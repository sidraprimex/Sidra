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
function luminance(rgb) {
  const linear = rgb.map(v => { const x = v / 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; });
  return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
}
function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x,y) => y-x);
  return (values[0] + .05) / (values[1] + .05);
}
const routes = ["/pricing", "/about", "/academy-partnership", "/privacy", "/terms", "/support", "/collections", "/custom-orders", "/studios", "/journal"];
try {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
    let cardColor, pageColor;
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
        const ctx = document.createElement("canvas").getContext("2d");
        const sample = (color) => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = color;
          ctx.fillRect(0, 0, 1, 1);
          return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
        };
        return {
          background: getComputedStyle(main).backgroundColor,
          backgroundRgb: sample(getComputedStyle(main).backgroundColor),
          bodyRgb: sample(getComputedStyle(main).color),
          headingRgb: sample(getComputedStyle(heading).color),
          heading: getComputedStyle(heading).color,
          font: getComputedStyle(heading).fontFamily,
          card: card ? getComputedStyle(card).backgroundColor : null,
          hasHomeFilm: Boolean(root.querySelector('video[src*="sidra-opening.mp4"]')),
        };
      });
      pageColor ??= actual.background;
      assert.equal(actual.background, pageColor, route + " shared canvas");
      assert.ok(actual.backgroundRgb.every((channel, i) => Math.abs(channel - [225,218,218][i]) <= 2), route + " warmer non-white canvas");
      assert.ok(contrast(actual.bodyRgb, actual.backgroundRgb) >= 4.5, route + " readable body text");
      assert.ok(contrast(actual.headingRgb, actual.backgroundRgb) >= 4.5, route + " readable headings");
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
    const skip = page.getByRole("button", { name: "Skip", exact: true });
    if (await skip.isVisible()) await skip.click();
    const founder = page.locator("main #founder");
    const footer = page.locator("footer.sidra-footer");
    await founder.waitFor({ state: "visible" });
    assert.equal(await founder.locator("h2").innerText(), "Syed Afshar Khadri");
    assert.equal(await footer.getByText("Syed Afshar Khadri", { exact: true }).count(), 0, "founder separate from footer");
    for (const section of [founder, footer]) {
      assert.equal(await section.locator('a[href="mailto:sidraprimex@gmail.com"]').count(), 1, "email action");
      assert.equal(await section.locator('a[href="https://wa.me/919019254743"]').count(), 1, "WhatsApp action");
      const contact = section.locator(".sidra-contact-link").first();
      assert.ok((await contact.boundingBox()).height >= 44, "contact touch target");
    }
    for (const href of ["/privacy", "/terms", "/no-refund-policy", "/shipping-policy", "/cancellation-policy", "/damage-claims-policy", "/seller-agreement", "/payout-recovery-policy"]) {
      assert.ok(await footer.locator('a.sidra-footer-pill[href="' + href + '"]').count(), href + " retained");
    }
    const founderStyle = await founder.locator("h2").evaluate(el => getComputedStyle(el).color);
    assert.equal(founderStyle, "rgb(248, 244, 240)", "founder heading readable on plum");
    await founder.screenshot({ path: path.join(output, "founder-" + viewport.width + ".png") });
    await footer.screenshot({ path: path.join(output, "footer-" + viewport.width + ".png") });
    console.log("PASS", viewport.width, "founder, contact actions and policy links");
    await page.goto(base + "/about#founder", { waitUntil: "domcontentloaded", timeout: 45000 });
    assert.equal(await page.locator("#founder").count(), 1);
    assert.equal(await page.locator("#founder h2").evaluate(el => getComputedStyle(el).color), "rgb(248, 244, 240)", "about founder contrast");
    // The official logo must load, fit without stretching, and link home.
    for (const route of ["/", "/about", "/pricing", "/login", "/academy/login"]) {
      await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 45000 });
      const skipOpening = page.getByRole("button", { name: "Skip", exact: true });
      if (await skipOpening.isVisible()) await skipOpening.click();
      const logo = page.locator(".sidra-official-logo").first();
      await logo.waitFor({ state: "visible" });
      await logo.evaluate(el => el.decode());
      const dimensions = await logo.evaluate(el => ({ nw: el.naturalWidth, nh: el.naturalHeight, width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height }));
      assert.equal(dimensions.nw, 320, route + " logo image width");
      assert.equal(dimensions.nh, 320, route + " logo image height");
      assert.ok(Math.abs(dimensions.width - dimensions.height) < 2, route + " undistorted logo");
      assert.ok(await page.locator('a[aria-label="Sidra Jewels home"][href="/"]').count(), route + " logo links home");
      console.log("PASS", viewport.width, route, "official logo loaded and linked");
    }
    await page.goto(base + "/", { waitUntil: "domcontentloaded", timeout: 45000 });
    const skipLogoFilm = page.getByRole("button", { name: "Skip", exact: true });
    if (await skipLogoFilm.isVisible()) await skipLogoFilm.click();
    for (const section of [page.locator("main #founder"),page.locator("footer.sidra-footer")]) {
      const logo = section.locator(".sidra-official-logo");
      await logo.evaluate(el => el.decode());
      assert.equal(await logo.evaluate(el => el.naturalWidth), 320);
    }
    if (viewport.width < 768) {
      const menu = page.locator('button[aria-controls="mobile-navigation"]');
      if (await menu.count()) {
        await menu.click();
        const logo = page.locator("#mobile-navigation .sidra-official-logo");
        await logo.waitFor({ state: "visible" });
        await logo.evaluate(el => el.decode());
        assert.equal(await logo.evaluate(el => el.naturalWidth), 320);
        await page.getByRole("button", { name: "Close navigation menu" }).click();
      }
    }
    for (const [url, size] of [["/icon",48],["/apple-icon",180],["/brand/logo.png",320],["/brand/icon-192.png",192],["/brand/icon-512.png",512]]) {
      const response = await page.request.get(base + url);
      assert.ok(response.ok(), url + " loads");
      assert.match(response.headers()["content-type"], /image\/png/);
      const png = await response.body();
      assert.equal(png.readUInt32BE(16), size, url + " actual width");
      assert.equal(png.readUInt32BE(20), size, url + " actual height");
    }
    const manifest = await (await page.request.get(base + "/manifest.webmanifest")).json();
    assert.equal(manifest.name, "Sidra Jewels");
    assert.ok(manifest.icons.some(icon => icon.src === "/brand/icon-512.png"));
    console.log("PASS", viewport.width, "official brand icons, founder and footer");
    await page.close();
  }
} finally {
  await browser.close();
}
