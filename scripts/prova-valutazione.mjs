// Prova end-to-end della valutazione dal server locale: arrivo con UTM, 4 passi, 4 foto, risultato.
// Salva uno screenshot per passo in .impeccable/review/ (prima 390 px, poi 1440 px).
// Uso: node scripts/prova-valutazione.mjs [--base=http://localhost:3000] [--solo-mobile]
// In modalità prova (senza Supabase) controlla anche .data/lead-prova.jsonl.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const base = process.argv.find((a) => a.startsWith("--base="))?.slice(7) ?? "http://localhost:3000";
const soloMobile = process.argv.includes("--solo-mobile");
const CHROME = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => existsSync(p));
const cartella = ".impeccable/review";
mkdirSync(cartella, { recursive: true });

const FOTO = {
  ant: "public/demo/a1-ant_dx.webp",
  post: "public/demo/a1-post_dx.webp",
  interni: "public/demo/yaris-plancia.webp",
  quadro: "public/demo/3008-plancia.webp",
};

const esito = (ok, testo) => console.log(`${ok ? "OK " : "KO "} ${testo}`);
const browser = await chromium.launch({ executablePath: CHROME, headless: true });

const giri = [["mobile", { width: 390, height: 844 }, true]];
if (!soloMobile) giri.push(["desktop", { width: 1440, height: 900 }, false]);

try {
  for (const [nome, viewport, mobile] of giri) {
    console.log(`\n--- ${nome} ---`);
    const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, locale: "it-IT", reducedMotion: "reduce" });
    const page = await context.newPage();
    const errori = [];
    page.on("pageerror", (e) => errori.push(e.message));
    const scatta = (passo) => page.screenshot({ path: `${cartella}/valuta-${passo}-${nome}.png`, fullPage: true });

    await page.goto(`${base}/?utm_source=facebook&utm_medium=cpc&utm_campaign=valuta-prova`, { waitUntil: "networkidle" });
    await page.goto(`${base}/valuta-la-tua-auto`, { waitUntil: "networkidle" });
    const form = page.locator("form").first();
    const avanti = form.getByRole("button", { name: /^Avanti/ });
    await scatta("1-auto");

    // Passo 1: senza dati non si va avanti
    await avanti.click();
    esito(await form.getByText("Scegli la marca").isVisible(), "passo 1: errori di validazione");
    await form.getByLabel("Marca", { exact: true }).selectOption("Audi");
    await form.getByLabel("Modello", { exact: true }).fill("A1");
    await form.getByLabel(/^Versione/).fill("Sportback 1.6 TDI");
    await form.getByLabel("Anno", { exact: true }).selectOption("2013");
    await form.getByLabel("Chilometri", { exact: true }).fill("250.000");
    await form.getByLabel("Alimentazione", { exact: true }).selectOption("diesel");
    await form.getByText("Manuale", { exact: true }).click();
    await avanti.click();

    // Passo 2
    await form.getByRole("heading", { name: "Com'è tenuta" }).waitFor();
    await avanti.click();
    esito(await form.getByText("Scegli le condizioni").isVisible(), "passo 2: condizioni obbligatorie");
    await form.getByText("Buone", { exact: true }).click();
    await form.getByLabel(/Danni, difetti/).fill("Piccolo graffio sul paraurti posteriore.");
    await scatta("2-condizioni");
    await avanti.click();

    // Passo 3: foto
    await form.getByRole("heading", { name: "Le foto" }).waitFor();
    await avanti.click();
    esito(await form.getByText(/Mancano queste foto/).isVisible(), "passo 3: foto obbligatorie richieste");
    for (const [casella, file] of Object.entries(FOTO)) {
      await page.locator(`#foto-${casella}`).setInputFiles(file);
    }
    await form.getByText("4 di 4").waitFor({ timeout: 30_000 });
    esito(true, "passo 3: 4 foto caricate");
    await scatta("3-foto");
    await avanti.click();

    // Passo 4: contatti
    await form.getByRole("heading", { name: "Dove ti richiamiamo" }).waitFor();
    const calcola = form.getByRole("button", { name: "Calcola la stima" });
    await calcola.click();
    const erroreNome = await form.getByText("Scrivi il tuo nome").waitFor({ timeout: 20_000 }).then(() => true, () => false);
    esito(erroreNome, "passo 4: errori del server mostrati");
    esito((await page.locator("#foto-ant").count()) === 1, "passo 4: dati dei passi precedenti ancora presenti");
    await form.getByText("La vendo", { exact: true }).click();
    await form.getByLabel("Nome", { exact: true }).fill("Prova Valutazione");
    await form.getByLabel("Telefono", { exact: true }).fill("333 000 0000");
    await form.locator("input[name=consenso_privacy]").check();
    await scatta("4-contatti");
    await calcola.click();

    const titolo = page.getByRole("heading", { name: /Stima indicativa|Abbiamo ricevuto dati e foto/ });
    await titolo.waitFor({ timeout: 90_000 });
    esito(true, `risultato: «${await titolo.innerText()}»`);
    await scatta("5-risultato");

    if (existsSync(".data/lead-prova.jsonl")) {
      const righe = readFileSync(".data/lead-prova.jsonl", "utf8").trim().split("\n");
      const ultimo = JSON.parse(righe.at(-1));
      esito(ultimo.tipo === "valutazione" && ultimo.utm_source === "facebook", `lead salvato (tipo ${ultimo.tipo}, utm_source ${ultimo.utm_source})`);
    }
    esito(errori.length === 0, errori.length ? `errori in pagina: ${errori.join(" | ")}` : "nessun errore in pagina");
    await context.close();
  }
} finally {
  await browser.close();
}
