import { describe, expect, it } from "vitest";
import { academyCommissionRate, DEFAULT_ACADEMY_CMS } from "@/lib/academy/defaultConfig";

describe("academy onboarding commission", () => {
  it("defaults to ten percent and caps legacy rates", () => {
    expect(DEFAULT_ACADEMY_CMS.commissionPercent).toBe(10);
    expect(academyCommissionRate(25)).toBe(10);
    expect(academyCommissionRate(undefined)).toBe(10);
    expect(academyCommissionRate(6)).toBe(6);
    expect(Math.round(200_000 * academyCommissionRate(10) / 100)).toBe(20_000);
  });
});
