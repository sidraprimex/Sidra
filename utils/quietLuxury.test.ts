import { describe, expect, it } from "vitest";
import { readFileSync, statSync } from "node:fs";

describe("quiet luxury opening and homepage", () => {
  it("ships both responsive film assets", () => {
    for (const filename of ["sidra-quiet-luxury.mp4", "sidra-quiet-luxury-mobile.mp4"]) {
      const path = "public/media/sidra/opening/" + filename;
      expect(statSync(path).size).toBeGreaterThan(100_000);
      expect(readFileSync(path).subarray(4, 8).toString()).toBe("ftyp");
    }
  });
  it("allows skipping, reduced motion and one viewing per session", () => {
    const code = readFileSync("components/motion/OpeningCinematic.tsx", "utf8");
    expect(code).toContain("DURATION_MS = 10000");
    expect(code).toContain("prefers-reduced-motion");
    expect(code).toContain("sessionStorage");
    expect(code).toContain("Skip");
  });
  it("keeps the homepage editorial and removes the full-page tinted slideshow", () => {
    const code = readFileSync("components/homepage/HomepageRenderer.tsx", "utf8");
    expect(code).toContain("sidra-home-gallery bg-ivory-100");
    expect(code).not.toContain("HomepageBackgroundSlideshow");
    expect(readFileSync("app/globals.css", "utf8")).toContain(".sidra-home-section > div > header h2");
  });
});
