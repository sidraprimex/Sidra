// Shared, pure financial policy for both Next.js and Firebase Functions.
export const PRODUCT_PRICE_COMMISSION_VERSION = "productPriceV1" as const;
export const DEFAULT_PLAN_RATES: Readonly<Record<string, number>> = {
  free: 1200, starter: 1000, growth: 400, luxury: 100, custom: 0,
};
export function moneyPaise(value: unknown): number {
  const amount = Number(value ?? 0);
  if (!Number.isSafeInteger(amount) || amount < 0) throw new Error("INVALID_MONEY_PAISE");
  return amount;
}
export function validRate(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(10000, Math.round(value)));
}
export function snapshotStudioCommission(studio: Record<string, unknown>, configuredPlans?: unknown) {
  const requested = String(studio.subscriptionPlan ?? "free");
  const expiry = studio.subscriptionExpiresAt;
  const expiresMs = expiry && typeof expiry === "object" && "toMillis" in expiry && typeof expiry.toMillis === "function"
    ? Number(expiry.toMillis()) : expiry ? Date.parse(String(expiry)) : null;
  const active = studio.subscriptionStatus === "active" && (expiresMs === null || (Number.isFinite(expiresMs) && expiresMs > Date.now()));
  const plan = active && Object.prototype.hasOwnProperty.call(DEFAULT_PLAN_RATES, requested) ? requested : "free";
  if (plan === "free") return { subscriptionPlan: "free", commissionRateBasisPoints: 1200 };
  const definitions = Array.isArray(configuredPlans) ? configuredPlans : [];
  const definition = definitions.find((item) => item && item.id === plan);
  const defaultRate = DEFAULT_PLAN_RATES[plan] ?? 1200;
  // Existing approved rates stay locked; current admin plan is a fallback only.
  const fallback = validRate(definition?.commissionBasisPoints, defaultRate);
  if (plan === "custom" && typeof studio.commissionRateBasisPoints !== "number") {
    throw new Error("CUSTOM_COMMISSION_NOT_CONFIGURED");
  }
  return { subscriptionPlan: plan, commissionRateBasisPoints: validRate(studio.commissionRateBasisPoints, fallback) };
}
export function calculateProductPriceCommission(input: {
  subtotalPaise: number; discountPaise?: number; commissionRateBasisPoints: number; sellerCostPaise?: number;
}) {
  const subtotalPaise = moneyPaise(input.subtotalPaise);
  const discountPaise = Math.min(subtotalPaise, moneyPaise(input.discountPaise));
  const commissionBasePaise = subtotalPaise - discountPaise;
  const rate = validRate(input.commissionRateBasisPoints, 1200);
  const commissionPaise = Math.round(commissionBasePaise * rate / 10000);
  const sellerCostPaise = moneyPaise(input.sellerCostPaise);
  const sellerEarningPaise = commissionBasePaise - commissionPaise;
  return {
    commissionPolicyVersion: PRODUCT_PRICE_COMMISSION_VERSION,
    commissionBasePaise, commissionRateBasisPoints: rate, commissionPaise,
    sellerEarningPaise, profitPaise: commissionBasePaise - sellerCostPaise,
    sellerProfitAfterCommissionPaise: sellerEarningPaise - sellerCostPaise,
  };
}
export function isProductPriceOrder(order: Record<string, unknown>): boolean {
  return order.commissionPolicyVersion === PRODUCT_PRICE_COMMISSION_VERSION;
}
export function getProductPriceSettlement(order: Record<string, unknown>, sellerShippingPaise = 0, priorAdvancePaise = 0) {
  const base = moneyPaise(order.commissionBasePaise);
  const commission = moneyPaise(order.commissionPaise);
  if (commission > base) throw new Error("INVALID_COMMISSION_SNAPSHOT");
  const sellerNetPaise = base - commission - moneyPaise(sellerShippingPaise);
  const balance = sellerNetPaise - moneyPaise(priorAdvancePaise);
  return { grossPaise: base, commissionPaise: commission, sellerAmountPaise: Math.max(0, balance),
    sellerEarningPaise: sellerNetPaise, recoveryDuePaise: Math.max(0, -balance) };
}
export function sellerShippingCost(order: Record<string, unknown>, ledger: Record<string, unknown>, logistics: Record<string, unknown>): number {
  const actual = moneyPaise(ledger.actualChargePaise ?? order.shippingPaise ?? 0);
  const allocation = ledger.allocation ?? logistics.shippingCostAllocation ?? "includedInPrice";
  if (allocation === "sidraSponsored") return 0;
  if (allocation === "buyerPaid") return Math.max(0, actual - moneyPaise(order.shippingPaise));
  if (allocation === "adminSplit") return Math.round(actual * validRate(logistics.sellerShareBasisPoints, 0) / 10000);
  return actual;
}
export function outstandingAdvance(payouts: readonly Record<string, unknown>[]): number {
  return payouts.filter((p) => ["materialAdvance", "makingAdvance", "costAdvance", "productionAdvance"].includes(String(p.type)) && !["cancelled", "rejected", "failed", "reversed"].includes(String(p.status))).reduce((sum, p) => sum + moneyPaise(p.sellerAmountPaise), 0);
}
