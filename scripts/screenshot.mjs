// Screenshot di verifica dal server locale (mai file://). Prima mobile 390 px, poi desktop 1440 px.
// Uso: node scripts/screenshot.mjs <percorso> [nome] [--solo-primo-schermo] [--base=http://localhost:3000]
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const percorso = args.find((a) => !a.startsWith("--")) ?? "/";
const nome = args.filter((a) => !a.startsWith("--"))[1] ?? (percorso.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home");
const soloPrimo = args.includes("--solo-primo-schermo");
const base = args.find((a) => a.startsWith("--base="))?.slice(7) ?? "http://localhost:3000";
const cartella = ".impeccable/review";

const CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find((p) => existsSync(p));

await mkdir(cartella, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
try {
  for (const [etichetta, viewport, mobile] of [
    ["mobile", { width: 390, height: 844 }, true],
    ["desktop", { width: 1440, height: 900 }, false],
  ]) {
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: 1,
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: "reduce",
      locale: "it-IT",
    });
    const page = await context.newPage();
    const errori = [];
    page.on("pageerror", (e) => errori.push(e.message));
    page.on("console", (m) => m.type() === "error" && errori.push(m.text()));
    await page.goto(`${base}${percorso}`, { waitUntil: "networkidle", timeout: 120_000 });
    await page.evaluate(() => document.fonts.ready);
    if (!soloPrimo) {
      // Scorre tutta la pagina: le immagini caricate pigramente partono solo quando entrano in vista.
      await page.evaluate(async () => {
        const passo = window.innerHeight * 0.8;
        for (let y = 0; y < document.documentElement.scrollHeight; y += passo) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
      // Attende le immagini ancora in caricamento, ma al massimo 8 secondi.
      await page.evaluate(() =>
        Promise.race([
          Promise.all(
            [...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })),
          ),
          new Promise((r) => setTimeout(r, 8000)),
        ]),
      );
    }
    const file = `${cartella}/${nome}-${etichetta}.png`;
    await page.screenshot({ path: file, fullPage: !soloPrimo });
    const larghezza = await page.evaluate(() => document.documentElement.scrollWidth);
    console.log(`${file}  scrollWidth=${larghezza}${larghezza > viewport.width ? "  ⚠ OVERFLOW ORIZZONTALE" : ""}`);
    if (errori.length) console.log(`  errori console: ${errori.slice(0, 5).join(" | ")}`);
    await context.close();
  }
} finally {
  await browser.close();
}
