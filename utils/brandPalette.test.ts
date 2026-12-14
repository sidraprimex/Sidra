import { describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const palette = createRequire(import.meta.url)("../scripts/brand-palette.cjs") as { normalizeColourValue: (value:string, prop:string)=>string };
describe("Sidra approved brand palette and navigation", () => {
  it("normalises old gold and black surfaces without losing alpha", () => {
    expect(palette.normalizeColourValue("#c8a96a","background-color")).toBe("#d9a7b0");
    expect(palette.normalizeColourValue("rgba(0,0,0,.4)","background")).toBe("rgba(59,30,53,.4)");
    expect(palette.normalizeColourValue("rgb(255 255 255 / var(--tw-bg-opacity))","background-color")).toBe("rgb(248 244 240 / var(--tw-bg-opacity))");
    expect(palette.normalizeColourValue("url(#abc)","fill")).toBe("url(#abc)");
  });
  it("keeps pricing exclusively on its public route and makes the founder linkable", () => {
    expect(readFileSync("app/page.tsx","utf8")).not.toContain("SellerPricingSection");
    expect(readFileSync("app/pricing/page.tsx","utf8")).toContain("SellerPricingSection");
    expect(readFileSync("app/about/page.tsx","utf8")).toContain("<FounderSpotlight about />");
    expect(readFileSync("components/layout/FounderSpotlight.tsx","utf8")).toContain('id="founder"');
    expect(readFileSync("components/layout/Navigation.tsx","utf8")).toContain('href: "/pricing"');
  });
});
