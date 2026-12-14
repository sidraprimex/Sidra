import crypto from "node:crypto";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { calculateCommissionPaise, type CommissionConfig } from "./commissionEngine";
import { prepareProductPriceSettlement, writeProductPriceSettlement } from "./productPriceSettlement";
import { isLegalTransition, type ActorRole, type OrderStatus } from "./orderStateMachine";

const customerVisibleStatuses = new Set<OrderStatus>(["placed", "accepted", "inProduction", "qualityCheck", "packaged", "readyToShip", "shipped", "inTransit", "outForDelivery", "delivered", "completed", "cancelled", "refundRequested", "refunded"]);

export const updateOrderStatus = onCall(async (request) => {
  if (!request.auth?.uid) throw new HttpsError("unauthenticated", "Authentication required.");
  const actorId = request.auth.uid;
  const role = String(request.auth.token.role ?? "customer") as ActorRole;
  const studioId = typeof request.auth.token.studioId === "string" ? request.auth.token.studioId : null;
  const orderId = String(request.data?.orderId ?? "");
  const nextStatus = String(request.data?.nextStatus ?? "") as OrderStatus;
  const force = Boolean(request.data?.force);
  const reason = String(request.data?.reason ?? "").trim();
  const shippingPackage = request.data?.shippingPackage;
  if (!orderId || !nextStatus) throw new HttpsError("invalid-argument", "Order and status are required.");

  const db = getFirestore();
  await db.runTransaction(async (transaction) => {
    const orderRef = db.collection("orders").doc(orderId);
    const snapshot = await transaction.get(orderRef);
    if (!snapshot.exists) throw new HttpsError("not-found", "Order not found.");
    const order = snapshot.data() ?? {};
    const current = String(order.orderStatus ?? "placed") as OrderStatus;

    if (role === "seller" && studioId !== order.studioId) throw new HttpsError("permission-denied", "Order does not belong to this Studio.");
    if (!isLegalTransition(current, nextStatus, role, force)) throw new HttpsError("failed-precondition", `Illegal transition ${current} -> ${nextStatus}.`);
    if ((role === "founder" || role === "superAdmin") && force && reason.length < 4) throw new HttpsError("invalid-argument", "Founder override reason is required.");

    if (nextStatus === "readyToShip") {
      const valid = shippingPackage
        && Number(shippingPackage.weightGrams) > 0
        && Number(shippingPackage.lengthCm) > 0
        && Number(shippingPackage.widthCm) > 0
        && Number(shippingPackage.heightCm) > 0
        && String(shippingPackage.courierName ?? "").trim().length > 1
        && String(shippingPackage.trackingNumber ?? "").trim().length > 2
        && String(shippingPackage.estimatedDeliveryDate ?? "").length > 0;
      if (!valid) throw new HttpsError("invalid-argument", "Complete shipping information is required.");
    }

    const timelineEntry = {
      id: crypto.randomUUID(),
      status: nextStatus,
      label: nextStatus,
      actorId,
      actorRole: role,
      reason: reason || null,
      createdAt: new Date().toISOString(),
      customerVisible: customerVisibleStatuses.has(nextStatus),
    };
    const update: Record<string, unknown> = {
      orderStatus: nextStatus,
      timeline: FieldValue.arrayUnion(timelineEntry),
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (nextStatus === "readyToShip") update.shippingPackage = shippingPackage;

    const prepared = nextStatus === "delivered" ? await prepareProductPriceSettlement(db, transaction, orderId, order) : null;
    if (prepared) {
      if (!prepared.existing) Object.assign(update, prepared.orderPatch);
      writeProductPriceSettlement(transaction, prepared);
    } else if (nextStatus === "delivered") {
      const plan = String(order.subscriptionPlan ?? "free");
      const maximumByPlan: Readonly<Record<string, number>> = {
        free: 1200,
        starter: 1000,
        growth: 400,
        luxury: 100,
        custom: 1200,
        commission: 1200,
        monthly500: 1000,
        monthly2000: 200,
      };
      const configuredRate = Math.max(
        0,
        Number(order.commissionRateBasisPoints ?? maximumByPlan[plan] ?? 1200),
      );
      const rate = Math.min(maximumByPlan[plan] ?? 1200, configuredRate);
      const shippingLedgerSnapshot = await transaction.get(
        db.collection("shippingLedgers").doc(orderId),
      );
      const actualShippingPaise = Math.max(
        0,
        Number(shippingLedgerSnapshot.data()?.actualChargePaise ?? order.shippingPaise ?? 0),
      );
      const profitPaise = Math.max(
        0,
        Number(order.subtotalPaise ?? 0)
          - Number(order.discountPaise ?? 0)
          - Number(order.sellerMakingCostPaise ?? order.sellerCostPaise ?? 0)
          - actualShippingPaise,
      );
      const config: CommissionConfig = {
        mode: "percentage",
        percentageBasisPoints: rate,
      };
      const commissionPaise = Number(order.commissionPaise ?? calculateCommissionPaise(profitPaise, config, "profit", plan));
      const payoutRef = db.collection("payouts").doc(`profit-${orderId}`);
      const payoutSnapshot = await transaction.get(payoutRef);
      if (!payoutSnapshot.exists) transaction.create(payoutRef, {
        payoutId: payoutRef.id,
        orderId,
        studioId: order.studioId,
        sellerUid: order.sellerUid ?? null,
        type: "profitSettlement",
        grossPaise: profitPaise,
        commissionPaise,
        sellerAmountPaise: Math.max(0, profitPaise - commissionPaise),
        commissionBasisPoints: rate,
        subscriptionPlan: plan,
        actualShippingPaise,
        status: "available",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    if (nextStatus === "qualityCheck") {
      const makingAdvancePaise = Math.max(0, Number(order.makingAdvancePaise ?? 0));
      if (makingAdvancePaise > 0) {
        const makingRef = db.collection("payouts").doc(`making-${orderId}`);
        const makingSnapshot = await transaction.get(makingRef);
        if (!makingSnapshot.exists) transaction.create(makingRef, {
          payoutId: makingRef.id,
          orderId,
          studioId: order.studioId,
          sellerUid: order.sellerUid ?? null,
          type: "makingAdvance",
          grossPaise: makingAdvancePaise,
          commissionPaise: 0,
          sellerAmountPaise: makingAdvancePaise,
          status: "available",
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
    }

    transaction.update(orderRef, update);
    transaction.create(db.collection("auditLogs").doc(), {
      action: force ? "orderForceTransitioned" : "orderStatusUpdated",
      actorId,
      actorRole: role,
      entityType: "order",
      entityId: orderId,
      before: { orderStatus: current },
      after: { orderStatus: nextStatus },
      reason: reason || null,
      createdAt: FieldValue.serverTimestamp(),
    });
    if (order.customerId) transaction.create(db.collection("notifications").doc(), {
      recipientUid: order.customerId,
      type: "orderStatusUpdated",
      title: `Order ${String(order.orderNumber ?? orderId)} updated`,
      body: `Your order is now ${nextStatus}.`,
      actionUrl: `/account/orders/${orderId}`,
      read: false,
      orderId,
      createdAt: FieldValue.serverTimestamp(),
    });
  });

  return { accepted: true };
});
