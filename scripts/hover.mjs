import { chromium } from "playwright-core";
// Screenshot di una sezione a riposo e con il mouse sopra un elemento.
// Uso: node scripts/hover.mjs .impeccable/review
const out = process.argv[2] ?? ".impeccable/review";
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
for (const [nome, vp, mobile] of [["mobile", { width: 390, height: 844 }, true], ["desktop", { width: 1440, height: 900 }, false]]) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);
  const sez = page.locator("section[aria-labelledby=titolo-scheda]");
  await sez.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await sez.screenshot({ path: `${out}/punti-${nome}.png` });
  if (!mobile) {
    await sez.locator("a").nth(1).hover();
    await page.waitForTimeout(500);
    await sez.screenshot({ path: `${out}/punti-${nome}-hover.png` });
  }
  await ctx.close();
}
await browser.close();
console.log("ok");
