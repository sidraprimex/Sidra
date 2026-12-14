import { SELLER_PLANS, type SellerSubscriptionPlan } from "@/types/seller-subscription";
import { calculateProductPriceCommission, validRate } from "@/firebase/functions/src/productPriceCommission";

export function commissionRateForPlan(plan: SellerSubscriptionPlan, configuredBasisPoints?: number): number {
  if (plan === "free") return 1200;
  const maximum = SELLER_PLANS[plan].maximumCommissionBasisPoints;
  if (plan === "custom") return validRate(configuredBasisPoints, maximum);
  return Math.min(maximum, validRate(configuredBasisPoints, maximum));
}

// Kept as a compatibility export for callers that also display profit.
// The commission itself is now based on merchandise selling price.
export function calculateProfitCommission(params: {
  readonly sellingSubtotalPaise: number; readonly sellerCostPaise: number;
  readonly plan: SellerSubscriptionPlan; readonly configuredBasisPoints?: number;
  readonly discountPaise?: number;
}) {
  const result = calculateProductPriceCommission({
    subtotalPaise: params.sellingSubtotalPaise, sellerCostPaise: params.sellerCostPaise,
    discountPaise: params.discountPaise,
    commissionRateBasisPoints: commissionRateForPlan(params.plan, params.configuredBasisPoints),
  });
  return { ...result, commissionBasisPoints: result.commissionRateBasisPoints };
}
