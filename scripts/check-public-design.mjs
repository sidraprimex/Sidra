// Browser-level regression for the public design system, using an isolated
// Playwright install in CI. No live accounts, payments or private data.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.SIDRA_PLAYWRIGHT_MODULE || "playwright");
const base = process.env.SIDRA_SMOKE_URL || "http://127.0.0.1:3100";
const output = process.env.SIDRA_SCREENSHOTS || "/tmp/sidra-public-design";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.SIDRA_CHROME ? { executablePath: process.env.SIDRA_CHROME } : {}),
  args: ["--no-sandbox"],
});
const routes = ["/pricing", "/about", "/academy-partnership", "/privacy", "/terms", "/support", "/collections", "/custom-orders", "/studios", "/journal"];
try {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
    let cardColor;
    for (const route of routes) {
      const response = await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 45000 });
      assert.ok(response && response.ok(), route + " HTTP response");
      await page.locator(".sidra-public-content main").first().waitFor({ state: "visible", timeout: 20000 });
      await page.locator(".sidra-public-content h1").first().waitFor({ state: "visible", timeout: 20000 });
      await page.evaluate(() => document.fonts.ready);
      const actual = await page.evaluate(() => {
        const root = document.querySelector(".sidra-public-content");
        const main = root.querySelector("main");
        const heading = root.querySelector("h1");
        const card = root.querySelector(".sidra-surface");
        return {
          background: getComputedStyle(main).backgroundColor,
          heading: getComputedStyle(heading).color,
          font: getComputedStyle(heading).fontFamily,
          card: card ? getComputedStyle(card).backgroundColor : null,
          hasHomeFilm: Boolean(root.querySelector('video[src*="sidra-opening.mp4"]')),
        };
      });
      assert.equal(actual.background, "rgb(248, 244, 240)", route + " shared canvas");
      assert.equal(actual.heading, "rgb(59, 30, 53)", route + " heading colour");
      assert.match(actual.font, /Cormorant Garamond/i, route + " display typography");
      assert.equal(actual.hasHomeFilm, false, route + " should not play home entrance film");
      if (["/pricing", "/about", "/academy-partnership", "/privacy", "/terms"].includes(route)) {
        assert.ok(actual.card && actual.card !== actual.background, route + " distinct card surface");
        cardColor ??= actual.card;
        assert.equal(actual.card, cardColor, route + " shared card surface");
      }
      await page.screenshot({ path: path.join(output, route.slice(1) + "-" + viewport.width + ".png"), fullPage: false });
      console.log("PASS", viewport.width, route, actual.background, actual.heading, actual.card || "no explicit card");
    }
    await page.goto(base + "/", { waitUntil: "domcontentloaded", timeout: 45000 });
    assert.equal(await page.locator(".sidra-public-content").count(), 0, "home is exempt from public page styling");
    await page.close();
  }
} finally {
  await browser.close();
}
