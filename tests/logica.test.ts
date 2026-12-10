import { describe, expect, it } from "vitest";
import { AUTO_DEMO } from "@/lib/auto/demo";
import {
  applicaCambioPrezzo,
  autoSimili,
  DISTANZA_MINIMA_TACCHE,
  copertina,
  creaSlug,
  nomeAuto,
  ordinaPerVetrina,
  prezzoRibassato,
  registroInterventi,
  righelloKm,
  slugify,
} from "@/lib/auto/logica";

const a1 = AUTO_DEMO.find((a) => a.id === "demo-a1")!;

describe("slug", () => {
  it("toglie accenti e simboli", () => {
    expect(slugify("Citroën C3 Aircross 1.2 PureTech")).toBe("citroen-c3-aircross-1-2-puretech");
  });
  it("marca-modello-versione-anno, univoco", () => {
    const base = { marca: "Audi", modello: "A1", versione: "1.6 TDI", immatricolazione_anno: 2013 };
    expect(creaSlug(base)).toBe("audi-a1-1-6-tdi-2013");
    expect(creaSlug(base, ["audi-a1-1-6-tdi-2013"])).toBe("audi-a1-1-6-tdi-2013-2");
    expect(creaSlug(base, ["audi-a1-1-6-tdi-2013", "audi-a1-1-6-tdi-2013-2"])).toBe(
      "audi-a1-1-6-tdi-2013-3",
    );
  });
});

describe("cambio prezzo", () => {
  const prima = { prezzo: 750000, prezzo_precedente: null, aggiornata_il: "2026-01-01T00:00:00.000Z" };
  const adesso = new Date("2026-11-28T10:00:00.000Z");

  it("se scende: prezzo ribassato e auto in cima", () => {
    const dopo = applicaCambioPrezzo(prima, 690000, adesso);
    expect(dopo).toEqual({ prezzo: 690000, prezzo_precedente: 750000, aggiornata_il: adesso.toISOString() });
    expect(prezzoRibassato(dopo)).toBe(true);
  });
  it("se sale: niente ribasso, ma torna comunque in cima", () => {
    const dopo = applicaCambioPrezzo({ ...prima, prezzo_precedente: 800000 }, 790000, adesso);
    expect(dopo.prezzo_precedente).toBeNull();
    expect(dopo.aggiornata_il).toBe(adesso.toISOString());
  });
  it("se non cambia: nulla cambia", () => {
    expect(applicaCambioPrezzo(prima, 750000, adesso)).toEqual(prima);
  });
});

describe("vetrina", () => {
  it("ultime aggiornate in cima, vendute in fondo", () => {
    const ordinate = ordinaPerVetrina(AUTO_DEMO);
    expect(ordinate.at(-1)?.stato).toBe("venduta");
    const vive = ordinate.filter((a) => a.stato !== "venduta");
    for (let i = 1; i < vive.length; i++) {
      expect(vive[i - 1].aggiornata_il >= vive[i].aggiornata_il).toBe(true);
    }
  });
  it("auto simili: esclude la corrente e le vendute", () => {
    const simili = autoSimili(a1, AUTO_DEMO, 3);
    expect(simili).toHaveLength(3);
    expect(simili.some((s) => s.id === a1.id || s.stato === "venduta")).toBe(false);
    expect(simili[0].carrozzeria).toBe("city_car");
  });
  it("nome e copertina", () => {
    expect(nomeAuto(a1)).toBe("Audi A1 Sportback 1.6 TDI Ambition");
    expect(copertina(a1)?.inquadratura).toBe("ant_dx");
    expect(copertina({ ...a1, copertina_foto_id: a1.foto[3].id })?.id).toBe(a1.foto[3].id);
  });
});

describe("registro interventi e righello", () => {
  it("interventi in ordine di km, previsto in fondo", () => {
    const r = registroInterventi(a1);
    expect(r[0].voce).toBe("Frizione e volano");
    expect(r.at(-1)?.tipo).toBe("previsto");
    const km = r.filter((v) => v.tipo === "intervento").map((v) => v.km ?? 0);
    expect([...km].sort((x, y) => x - y)).toEqual(km);
  });
  it("righello: la scala parte vicino al primo intervento, non da 0", () => {
    const { inizio, fondoScala, tacche, punti } = righelloKm(a1);
    expect(inizio).toBe(175000);
    expect(fondoScala).toBe(275000);
    expect(tacche).toEqual([175000, 200000, 225000, 250000, 275000]);
    const oggi = punti.find((p) => p.tipo === "oggi")!;
    expect(oggi.km).toBe(250400);
    expect(punti.every((p) => p.posizione >= 0 && p.posizione <= 1)).toBe(true);
  });
  it("righello: stesso km = una tacca sola, e tacche sempre distanziate", () => {
    const { punti } = righelloKm(a1);
    const a246 = punti.find((p) => p.km === 246000)!;
    expect(a246.ids).toEqual(expect.arrayContaining(["tagliando", "olio"]));
    for (let i = 1; i < punti.length; i++) {
      expect(punti[i].posizione - punti[i - 1].posizione).toBeGreaterThanOrEqual(DISTANZA_MINIMA_TACCHE - 1e-9);
    }
  });
});
