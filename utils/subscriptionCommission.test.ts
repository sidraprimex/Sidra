import { describe, expect, it } from "vitest";
import { calculateProfitCommission, commissionRateForPlan } from "@/utils/subscriptionCommission";
import { calculateProductPriceCommission, getProductPriceSettlement, snapshotStudioCommission, sellerShippingCost, outstandingAdvance } from "@/firebase/functions/src/productPriceCommission";

describe("product-price marketplace commission", () => {
  it("charges Rs 12,000 on a Rs 1 lakh Free sale, regardless of cost", () => {
    for (const cost of [0, 6_000_000, 10_000_000, 12_000_000]) {
      const result = calculateProfitCommission({ sellingSubtotalPaise: 10_000_000, sellerCostPaise: cost, plan: "free" });
      expect(result.commissionPaise).toBe(1_200_000);
      expect(result.sellerEarningPaise).toBe(8_800_000);
      expect(result.sellerProfitAfterCommissionPaise).toBe(8_800_000 - cost);
    }
  });
  it.each([["free",1200],["starter",1000],["growth",400],["luxury",100]] as const)("uses %s rate", (plan, rate) => {
    expect(calculateProfitCommission({ sellingSubtotalPaise: 10_000_000, sellerCostPaise: 6_000_000, plan }).commissionPaise).toBe(rate * 1000);
  });
  it("keeps Free fixed and supports approved paid and custom rates", () => {
    expect(commissionRateForPlan("free", 500)).toBe(1200);
    expect(commissionRateForPlan("starter", 1500)).toBe(1000);
    expect(commissionRateForPlan("growth", 0)).toBe(0);
    expect(commissionRateForPlan("custom", 350)).toBe(350);
    expect(snapshotStudioCommission({ subscriptionPlan: "growth", subscriptionStatus: "active", commissionRateBasisPoints: 350 })).toEqual({subscriptionPlan:"growth", commissionRateBasisPoints:350});
    expect(snapshotStudioCommission({ subscriptionPlan: "growth", subscriptionStatus: "expired", commissionRateBasisPoints: 350 }).commissionRateBasisPoints).toBe(1200);
  });
  it("uses merchandise after seller discount; never includes separate shipping or cost", () => {
    const result = calculateProductPriceCommission({subtotalPaise: 100_000, discountPaise: 10_000, commissionRateBasisPoints:1200, sellerCostPaise:99_000});
    expect(result.commissionBasePaise).toBe(90_000);
    expect(result.commissionPaise).toBe(10_800);
    expect(result.sellerEarningPaise).toBe(79_200);
  });
  it("does not deduct commission twice or pay production advances twice", () => {
    const order = calculateProductPriceCommission({subtotalPaise:100_000,commissionRateBasisPoints:1200});
    expect(getProductPriceSettlement(order, 3000, 20_000)).toMatchObject({commissionPaise:12_000,sellerAmountPaise:65_000,recoveryDuePaise:0});
    expect(getProductPriceSettlement(order, 3000, 90_000)).toMatchObject({sellerAmountPaise:0,recoveryDuePaise:5000});
    expect(outstandingAdvance([{type:"makingAdvance",status:"paid",sellerAmountPaise:20000},{type:"makingAdvance",status:"cancelled",sellerAmountPaise:10000}])).toBe(20000);
    expect(sellerShippingCost({shippingPaise:9900},{actualChargePaise:9900,allocation:"buyerPaid"},{})).toBe(0);
  });
  it("rejects invalid money", () => {
    expect(() => calculateProductPriceCommission({subtotalPaise:-1,commissionRateBasisPoints:1200})).toThrow();
  });
});
