import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(p, "utf8");

describe("shared public Sidra design system", () => {
  it("derives public design roles from the approved four brand tokens", () => {
    const tokens = read("styles/tokens.css");
    expect(tokens).toContain("--sidra-page-bg: color-mix(in srgb, var(--color-porcelain) 88%, var(--color-deep-plum))");
    expect(tokens).toContain("--sidra-card-bg: color-mix(in srgb, var(--color-porcelain) 96%, var(--color-deep-plum))");
    expect(tokens).toContain("--sidra-heading: var(--color-deep-plum)");
    expect(tokens).toContain("--sidra-body-text: var(--color-deep-onyx)");
    expect(read("app/globals.css")).toContain('@import "../styles/public-design.css"');
  });
  it("scopes the design to public pages and preserves the cinematic home", () => {
    const frame = read("components/layout/SiteFrame.tsx");
    expect(frame).toContain('pathname === "/" ? "flex-1" : "sidra-public-content flex-1"');
    expect(frame).toContain('pathname === "/" ? <OpeningCinematic /> : null');
    expect(read("components/homepage/HomepageRenderer.tsx")).toContain("<HomepageBackgroundSlideshow");
    expect(read("components/motion/OpeningCinematic.tsx")).toContain("sidra-opening.mp4");
  });
  it("uses shared surfaces for pricing, founder, partner and all legal policies", () => {
    for (const p of ["components/homepage/SellerPricingSection.tsx","app/about/page.tsx","app/academy-partnership/page.tsx","components/legal/LegalPolicyPage.tsx"]) expect(read(p)).toContain("sidra-surface");
    expect(read("components/homepage/SellerPricingSection.tsx")).not.toContain("radial-gradient");
    expect(read("components/legal/LegalPolicyPage.tsx")).not.toContain("radial-gradient");
    expect(read("components/ui/Button.tsx")).toContain("data-sidra-button={variant}");
  });
  it("keeps media contrast while removing full-page dark themes from menu destinations", () => {
    for (const p of ["app/collections/page.tsx","app/custom-orders/page.tsx","app/journal/page.tsx"]) {
      expect(read(p)).toContain("sidra-media-card");
      expect(read(p)).toContain("sidra-page");
    }
    expect(read("app/support/page.tsx")).toContain("sidra-page-band");
    expect(read("styles/public-design.css")).toContain("var(--sidra-card-bg)");
  });
});
