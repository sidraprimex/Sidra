import { FieldValue, type Firestore, type Transaction } from "firebase-admin/firestore";
import { getProductPriceSettlement, isProductPriceOrder, outstandingAdvance, sellerShippingCost, moneyPaise } from "./productPriceCommission";

// Must run before any transaction writes. Existing settlements are immutable here.
export async function prepareProductPriceSettlement(db: Firestore, transaction: Transaction, orderId: string, order: Record<string, unknown>) {
  if (!isProductPriceOrder(order)) return null;
  const ref = db.collection("payouts").doc(`profit-${orderId}`);
  const [existing, shipping, logistics, settings, payouts] = await Promise.all([
    transaction.get(ref),
    transaction.get(db.collection("shippingLedgers").doc(orderId)),
    transaction.get(db.collection("settings").doc("logistics")),
    transaction.get(db.collection("settings").doc("sellerCommerce")),
    transaction.get(db.collection("payouts").where("orderId", "==", orderId)),
  ]);
  if (existing.exists) return { ref, existing: true as const };
  if (order.paymentStatus !== "paid") throw new Error("ORDER_PAYMENT_NOT_SETTLED");
  const ledger = shipping.data() ?? {};
  const sellerShippingPaise = sellerShippingCost(order, ledger, logistics.data() ?? {});
  const priorAdvancePaise = outstandingAdvance(payouts.docs.map(doc => doc.data()));
  const finance = getProductPriceSettlement(order, sellerShippingPaise, priorAdvancePaise);
  const rawDays = Number(order.disputeWindowDays ?? settings.data()?.disputeWindowDays ?? 3);
  const disputeWindowDays = Number.isFinite(rawDays) ? Math.max(0, Math.floor(rawDays)) : 3;
  const actualShippingPaise = moneyPaise(ledger.actualChargePaise ?? order.shippingPaise);
  const orderPatch = {
    sellerEarningPaise: finance.sellerEarningPaise,
    actualShippingPaise,
    sellerShippingPaise,
    sellerProfitAfterCommissionPaise: finance.sellerEarningPaise - moneyPaise(order.sellerMakingCostPaise ?? order.sellerCostPaise),
    recoveryDuePaise: finance.recoveryDuePaise,
  };
  const payout = {
    payoutId: ref.id, orderId, studioId: order.studioId,
    sellerUid: order.sellerUid ?? null, type: "orderSettlement",
    ...finance, commissionPolicyVersion: order.commissionPolicyVersion,
    commissionBasePaise: order.commissionBasePaise,
    commissionBasisPoints: order.commissionRateBasisPoints, subscriptionPlan: order.subscriptionPlan ?? "free",
    actualShippingPaise, sellerShippingPaise, priorAdvancePaise,
    status: disputeWindowDays > 0 ? "pending" : "available",
    availableAfter: new Date(Date.now() + disputeWindowDays * 86_400_000).toISOString(),
    createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(),
  };
  return { ref, existing: false as const, orderPatch, payout };
}

export function writeProductPriceSettlement(transaction: Transaction, prepared: Awaited<ReturnType<typeof prepareProductPriceSettlement>>) {
  if (prepared && !prepared.existing) transaction.create(prepared.ref, prepared.payout);
}
