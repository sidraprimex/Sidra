import { describe, expect, it } from "vitest";
import { readFileSync, statSync } from "node:fs";

describe("restored Sidra cinematic homepage", () => {
  it("uses the original opening video, not the replacement montage", () => {
    const opening = readFileSync("components/motion/OpeningCinematic.tsx", "utf8");
    expect(opening).toContain('/media/sidra/opening/sidra-opening.mp4');
    expect(opening).not.toContain("sidra-quiet-luxury");
    expect(statSync("public/media/sidra/opening/sidra-opening.mp4").size).toBeGreaterThan(100000);
  });
  it("retains a different hero artwork on reload and the original slow-motion background", () => {
    const hero = readFileSync("components/homepage/SidraHeroExperience.tsx", "utf8");
    const home = readFileSync("components/homepage/HomepageRenderer.tsx", "utf8");
    const slideshow = readFileSync("components/homepage/HomepageBackgroundSlideshow.tsx", "utf8");
    expect(hero).toContain("chooseNextImage(imagePool)");
    expect(hero).toContain("image !== previous");
    expect(home).toContain("<HomepageBackgroundSlideshow");
    expect(slideshow).toContain("duration: 9");
    expect(slideshow).toContain("6200");
    expect(slideshow).toContain("prefers-reduced-motion");
  });
  it("uses moderated, local cinematic overlays and retains the approved palette", () => {
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toContain(".sidra-hero-scrim");
    expect(css).toContain(".sidra-cinematic-section");
    expect(css).toContain("var(--sidra-film-accent) 4%");
    expect(css).toContain("var(--color-deep-onyx) 62%");
  });
});
