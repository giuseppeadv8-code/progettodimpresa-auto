// Screenshot del menu della navbar aperto su telefono (390 px).
import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.goto("http://localhost:3000/auto", { waitUntil: "networkidle", timeout: 120000 });
await page.getByRole("button", { name: "Apri il menu" }).click();
await page.waitForTimeout(600);
await page.screenshot({ path: ".impeccable/review/menu-mobile.png" });
await browser.close();
console.log("ok");
