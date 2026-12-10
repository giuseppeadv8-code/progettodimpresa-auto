// Diagnosi a 390 px: errori di idratazione completi ed elementi più larghi dello schermo.
import { chromium } from "playwright-core";
const percorso = process.argv[2] ?? "/";
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: process.argv.includes("--ridotto") ? "reduce" : "no-preference" });
const page = await ctx.newPage();
const errori = [];
page.on("console", (m) => m.type() === "error" && errori.push(m.text()));
await page.goto(`http://localhost:3000${percorso}`, { waitUntil: "networkidle", timeout: 120000 });
for (const e of errori) console.log(e.split("\n").filter((r) => /^\s*[+-]\s/.test(r) || r.includes("didn't match")).slice(0, 12).join("\n"));
const larghi = await page.evaluate(() =>
  [...document.querySelectorAll("body *")]
    .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1)
    .slice(0, 8)
    .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 80)} right=${Math.round(el.getBoundingClientRect().right)}`),
);
console.log("Più larghi dello schermo:\n" + larghi.join("\n"));
await browser.close();
