// Prova end-to-end dal server locale: arrivo con UTM, form "scheda tecnica", download del PDF.
// Uso: node scripts/prova-flusso.mjs [slug] [--base=http://localhost:3000]
import { existsSync, readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const slug = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "audi-a1-sportback-1-6-tdi-2013";
const base = process.argv.find((a) => a.startsWith("--base="))?.slice(7) ?? "http://localhost:3000";
const CHROME = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => existsSync(p));

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true });
const page = await context.newPage();
const errori = [];
page.on("pageerror", (e) => errori.push(e.message));

// 1. arrivo da un link WhatsApp tracciato, poi navigo
await page.goto(`${base}/?utm_source=whatsapp&utm_medium=messaggio&utm_campaign=prova`, { waitUntil: "networkidle" });
await page.goto(`${base}/auto/${slug}`, { waitUntil: "networkidle" });

// 2. invio senza dati: errori in italiano
await page.locator("#richiesta button[type=submit]").click();
await page.waitForSelector("#richiesta [role=alert]");
const erroreVisibile = await page.locator("#richiesta").innerText();
console.log(erroreVisibile.includes("Scrivi il tuo nome") ? "OK  errori di validazione mostrati" : "KO  errori di validazione");

// 3. scheda tecnica con dati
const riquadro = page.locator("main").getByRole("button", { name: "Scarica la scheda tecnica" }).first();
await riquadro.click();
const form = page.locator("form").filter({ has: page.getByRole("button", { name: "Scarica il PDF" }) }).first();
await form.getByLabel("Nome").fill("Prova Automatica");
await form.getByLabel("Telefono").fill("333 000 0000");
await form.locator("input[name=consenso_privacy]").check();
await form.getByRole("button", { name: "Scarica il PDF" }).click();
const link = page.getByRole("link", { name: /Scarica la scheda tecnica \(PDF\)/ });
await link.waitFor({ timeout: 30_000 });
console.log("OK  form inviato, link al PDF mostrato");
const href = await link.getAttribute("href");
const res = await context.request.get(`${base}${href}`);
const corpo = await res.body();
console.log(res.ok() && corpo.subarray(0, 4).toString() === "%PDF" ? `OK  PDF scaricato (${corpo.length} byte)` : `KO  PDF: ${res.status()}`);

// 4. senza token: rimanda alla scheda
const senza = await context.request.get(`${base}/auto/${slug}/scheda-tecnica`, { maxRedirects: 0 });
console.log(senza.status() === 303 ? "OK  senza token il PDF non si scarica" : `KO  senza token: ${senza.status()}`);

// 5. il lead registrato porta la provenienza
if (existsSync(".data/lead-prova.jsonl")) {
  const righe = readFileSync(".data/lead-prova.jsonl", "utf8").trim().split("\n");
  const ultimo = JSON.parse(righe.at(-1));
  const okProv = ultimo.utm_source === "whatsapp" && ultimo.utm_campaign === "prova" && ultimo.pagina === `/auto/${slug}` && ultimo.auto_nome;
  console.log(okProv ? `OK  lead salvato con provenienza (${ultimo.utm_source}, ${ultimo.pagina}, ${ultimo.auto_nome})` : `KO  provenienza: ${JSON.stringify(ultimo)}`);
}

await page.screenshot({ path: ".impeccable/review/flusso-mobile.png", fullPage: false });
if (errori.length) console.log("errori console:", errori.slice(0, 3).join(" | "));
await browser.close();
