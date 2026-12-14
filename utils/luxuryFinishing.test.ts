import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { sidraBrandIdentity as brand } from "@/config/brandIdentity";
const read = (p: string) => readFileSync(p, "utf8");
describe("Sidra editorial finishing", () => {
  it("keeps a standalone founder feature on home and about, outside policy navigation", () => {
    expect(read("app/page.tsx")).toContain("<FounderSpotlight />");
    expect(read("app/about/page.tsx")).toContain("<FounderSpotlight about />");
    expect(read("components/layout/Footer.tsx")).not.toContain("BrandIdentity footer");
    expect(read("components/layout/FounderSpotlight.tsx")).toContain("sidra-founder-monogram");
  });
  it("uses real clickable contact links and preserves CMS footer routes", () => {
    const contact = read("components/layout/ContactActions.tsx");
    expect(contact).toContain("mailto:");
    expect(contact).toContain("href={brand.whatsappUrl}");
    expect(brand.whatsappUrl).toBe("https://wa.me/919019254743");
    expect(brand.email).toBe("sidraprimex@gmail.com");
    const footer = read("components/layout/Footer.tsx");
    expect(footer).toContain("content.groups.map");
    expect(footer).toContain("href={link.href}");
    expect(footer).toContain("sidra-footer-pill");
  });
  it("uses the same warm public surfaces and leaves homepage media unchanged", () => {
    expect(read("styles/tokens.css")).toContain("--sidra-page-bg: color-mix(in srgb, var(--color-porcelain) 88%, var(--color-deep-plum))");
    expect(read("app/globals.css")).toContain('@import "../styles/luxury-finishing.css"');
    expect(read("components/homepage/HomepageRenderer.tsx")).toContain("HomepageBackgroundSlideshow");
    expect(read("components/motion/OpeningCinematic.tsx")).toContain("sidra-opening.mp4");
  });
});
