import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { sidraBrandIdentity, sidraOrganizationSchema } from "@/config/brandIdentity";
const read = (p: string) => readFileSync(p, "utf8");
describe("official Sidra brand logo", () => {
  it("ships the verified optimized upload without recolouring or redrawing", () => {
    const logo = readFileSync("public" + sidraBrandIdentity.logoPath);
    expect(logo.subarray(8,12).toString()).toBe("WEBP");
    expect(createHash("sha1").update("blob " + logo.length + "\0").update(logo).digest("hex")).toBe("39a70829c77eb7a3ebba9de2988505d035be853b");
  });
  it("uses shared logo components across customer-facing branding and workspace shells", () => {
    for (const p of ["components/layout/Navigation.tsx","components/layout/MobileNavigation.tsx","components/layout/Footer.tsx","components/layout/FounderSpotlight.tsx","components/auth/AuthShell.tsx","components/account/AccountShell.tsx","components/ui/PremiumLoader.tsx","components/motion/OpeningCinematic.tsx","app/academy/login/page.tsx","app/academy/register/page.tsx","app/academy/certificate/page.tsx","app/join-academy/page.tsx"]) expect(read(p)).toMatch(/<Sidra(?:Logo|BrandLink)\b/);
    expect(read("components/layout/SidraLogo.tsx")).toContain("sidraBrandIdentity.logoPath");
  });
  it("includes favicon, Apple touch icon, manifest, social preview and organization logo", () => {
    expect(sidraOrganizationSchema.logo.url).toBe("https://www.sidrajewels.in/brand/logo.png");
    for (const p of ["app/icon.ts","app/apple-icon.ts","app/brand/logo.png/route.ts","app/brand/icon-192.png/route.ts","app/brand/icon-512.png/route.ts"]) expect(read(p)).toContain("officialBrandPng");
    expect(read("app/manifest.ts")).toContain("/brand/icon-512.png");
    expect(read("app/layout.tsx")).toContain('url: "/brand/logo.png"');
  });
});
