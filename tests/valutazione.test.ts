import { describe, expect, it } from "vitest";
import { corpoWebhook, type LeadSalvato } from "@/lib/lead/webhook";
import { tipoDaiByte } from "@/lib/valutazione/archivio-foto";
import { nuovaBozza, verificaBozza } from "@/lib/valutazione/bozza";
import { applicaRibasso, stimaDaMostrare, stimaPlausibile } from "@/lib/valutazione/calcolo";
import { bloccoWebhookValutazione, riassuntoAuto, type ValutazionePerInvio } from "@/lib/valutazione/riepilogo";
import { autoValutazioneSchema, valutazioneSchema } from "@/lib/valutazione/schema";

describe("ribasso", () => {
  it("toglie la percentuale e arrotonda per difetto ai 100 €", () => {
    // 9.850 € e 11.200 € di mercato, ribasso 20%: 7.880 → 7.800, 8.960 → 8.900
    expect(applicaRibasso(985_000, 1_120_000, 20)).toEqual({ offertaMin: 780_000, offertaMax: 890_000 });
  });
  it("resta in centesimi interi e il massimo non scende sotto il minimo", () => {
    const r = applicaRibasso(333_333, 333_399, 15);
    expect(Number.isInteger(r.offertaMin)).toBe(true);
    expect(r.offertaMax).toBeGreaterThanOrEqual(r.offertaMin);
    expect(r.offertaMin % 10_000).toBe(0);
  });
  it("con ribasso 0 arrotonda soltanto", () => {
    expect(applicaRibasso(1_234_567, 1_299_999, 0)).toEqual({ offertaMin: 1_230_000, offertaMax: 1_290_000 });
  });
});

describe("stima plausibile", () => {
  const ok = { mercatoMin: 800_000, mercatoMax: 1_000_000, fiducia: "media" as const };
  it("accetta una forbice normale", () => expect(stimaPlausibile(ok)).toBe(true));
  it("scarta fiducia nessuna", () => expect(stimaPlausibile({ ...ok, fiducia: "nessuna" })).toBe(false));
  it("scarta cifre troppo basse o troppo alte", () => {
    expect(stimaPlausibile({ ...ok, mercatoMin: 20_000 })).toBe(false);
    expect(stimaPlausibile({ ...ok, mercatoMax: 30_000_000 })).toBe(false);
  });
  it("scarta forbici troppo larghe o rovesciate", () => {
    expect(stimaPlausibile({ ...ok, mercatoMin: 300_00 * 2, mercatoMax: 300_00 * 6 })).toBe(false);
    expect(stimaPlausibile({ ...ok, mercatoMin: 1_000_000, mercatoMax: 800_000 })).toBe(false);
  });
});

describe("stima da mostrare", () => {
  it("forbice con fiducia media o alta", () => {
    expect(stimaDaMostrare({ offertaMin: 700_000, offertaMax: 800_000, fiducia: "alta" })).toEqual({
      tipo: "intervallo",
      min: 700_000,
      max: 800_000,
    });
  });
  it("solo «da» con fiducia bassa", () => {
    expect(stimaDaMostrare({ offertaMin: 700_000, offertaMax: 800_000, fiducia: "bassa" })).toEqual({ tipo: "da", min: 700_000 });
  });
  it("niente cifra senza stima", () => {
    expect(stimaDaMostrare({ offertaMin: null, offertaMax: null, fiducia: null })).toBeNull();
  });
});

const autoValida = {
  marca: "Audi",
  modello: "A1",
  versione: "",
  immatricolazione_mese: "",
  immatricolazione_anno: "2013",
  km: "250.000",
  alimentazione: "diesel",
  cambio: "manuale",
  carrozzeria: "",
  condizioni: "buone",
  tagliandi_documentati: "si",
  proprietari: "",
  danni_note: "",
  targa: "ab 123 cd",
};

describe("schema della valutazione", () => {
  it("normalizza km, targa e campi vuoti", () => {
    const r = autoValutazioneSchema.parse(autoValida);
    expect(r.km).toBe(250_000);
    expect(r.targa).toBe("AB123CD");
    expect(r.versione).toBeNull();
    expect(r.immatricolazione_mese).toBeNull();
    expect(r.tagliandi_documentati).toBe(true);
    expect(r.carrozzeria).toBeNull();
  });
  it("vuole le foto (bozza), il telefono e il consenso", () => {
    const r = valutazioneSchema.safeParse({ ...autoValida, intento: "vendita", nome: "Mario", telefono: "12", consenso_privacy: false });
    expect(r.success).toBe(false);
    const campi = r.success ? [] : r.error.issues.map((i) => i.path[0]);
    expect(campi).toEqual(expect.arrayContaining(["bozza", "telefono", "consenso_privacy"]));
  });
  it("accetta una richiesta completa", () => {
    const r = valutazioneSchema.safeParse({
      ...autoValida,
      intento: "permuta",
      nome: "Mario Rossi",
      telefono: "333 123 4567",
      consenso_privacy: true,
      bozza: "0b6b2f5e-8c1d-4c55-9a43-3f0b7d1e2a10",
      bozza_token: "123456789.abcdefghijk",
    });
    expect(r.success).toBe(true);
  });
  it("rifiuta una targa impossibile", () => {
    expect(autoValutazioneSchema.safeParse({ ...autoValida, targa: "!!" }).success).toBe(false);
  });
});

describe("bozza firmata", () => {
  it("vale per la sua cartella e scade", () => {
    const chiave = "test";
    const { bozza, token } = nuovaBozza(1_000, chiave);
    expect(verificaBozza(bozza, token, 2_000, chiave)).toBe(true);
    expect(verificaBozza("0b6b2f5e-8c1d-4c55-9a43-3f0b7d1e2a10", token, 2_000, chiave)).toBe(false);
    expect(verificaBozza(bozza, token, 1_000 + 4 * 60 * 60_000, chiave)).toBe(false);
  });
});

describe("tipo della foto dai byte", () => {
  it("riconosce WebP e JPEG, rifiuta il resto", () => {
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, 0]);
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0]);
    expect(tipoDaiByte(webp)).toBe("image/webp");
    expect(tipoDaiByte(jpeg)).toBe("image/jpeg");
    expect(tipoDaiByte(new TextEncoder().encode("<svg></svg>"))).toBeNull();
  });
});

describe("valutazione verso l'app TAC", () => {
  const v: ValutazionePerInvio = {
    id: "v1",
    intento: "permuta",
    marca: "Audi",
    modello: "A1",
    versione: null,
    immatricolazione_anno: 2013,
    km: 250_000,
    stima_stato: "pronta",
    offerta_min: 780_000,
    offerta_max: 890_000,
    mercato_min: 985_000,
    mercato_max: 1_120_000,
    fiducia: "media",
  };
  const lead = { id: 1, creato_il: "x", tipo: "valutazione", nome: "M", telefono: "3", tentativi: 0 } as LeadSalvato;

  it("aggiunge il blocco valutazione solo quando c'è", () => {
    expect(corpoWebhook(lead, null)).not.toHaveProperty("valutazione");
    const corpo = corpoWebhook(lead, null, bloccoWebhookValutazione(v, "https://sito/admin/valutazioni#v-v1"));
    expect(corpo.valutazione).toMatchObject({
      auto: "Audi A1",
      stima_mostrata_al_cliente: { min_centesimi: 780_000, testo: "7.800 € - 8.900 €" },
    });
  });
  it("riassume l'auto nel messaggio del lead", () => {
    const testo = riassuntoAuto(
      { ...v, immatricolazione_mese: 3, alimentazione: "diesel", cambio: "manuale", condizioni: "buone" },
      "permuta",
      "Fiat Panda",
    );
    expect(testo).toContain("la do in permuta (interessato a Fiat Panda)");
    expect(testo).toContain("250.000 km");
  });
});
