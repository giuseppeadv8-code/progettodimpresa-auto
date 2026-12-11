import { describe, expect, it } from "vitest";
import { AUTO_DEMO } from "@/lib/auto/demo";
import {
  FILTRI_VUOTI,
  applicaFiltri,
  calcolaFaccette,
  filtroUtile,
  leggiFiltri,
  scriviFiltri,
  tutteLeScelte,
} from "@/lib/auto/filtri";
import { MARCHE } from "@/lib/auto/marche";
import { CARROZZERIE } from "@/lib/auto/types";

describe("filtri vetrina", () => {
  it("URL → filtri → URL", () => {
    const f = leggiFiltri(
      new URLSearchParams("marca=Audi&carrozzeria=suv&prezzo=12000&neopatentati=1&ordine=km_asc"),
    );
    expect(f).toMatchObject({
      marca: "Audi",
      carrozzeria: "suv",
      prezzoMax: 12000,
      neopatentati: true,
      ordine: "km_asc",
    });
    expect(scriviFiltri(f).toString()).toBe(
      "marca=Audi&carrozzeria=suv&prezzo=12000&neopatentati=1&ordine=km_asc",
    );
  });
  it("ignora valori non ammessi", () => {
    const f = leggiFiltri(new URLSearchParams("carrozzeria=astronave&ordine=caso"));
    expect(f.carrozzeria).toBeNull();
    expect(f.ordine).toBe("recenti");
  });
  it("filtra per prezzo massimo in euro e neopatentati", () => {
    const r = applicaFiltri(AUTO_DEMO, { ...FILTRI_VUOTI, prezzoMax: 7000, neopatentati: true });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((a) => (a.prezzo ?? 0) <= 700000 && a.neopatentati)).toBe(true);
  });
  it("ordina per prezzo", () => {
    const r = applicaFiltri(AUTO_DEMO, { ...FILTRI_VUOTI, ordine: "prezzo_asc" });
    for (let i = 1; i < r.length; i++) expect((r[i - 1].prezzo ?? 0) <= (r[i].prezzo ?? 0)).toBe(true);
  });
  it("faccette: un filtro con un solo valore non serve", () => {
    const f = calcolaFaccette(AUTO_DEMO);
    expect(filtroUtile(f.carrozzerie)).toBe(true);
    const soloAudi = calcolaFaccette(AUTO_DEMO.filter((a) => a.marca === "Audi"));
    expect(filtroUtile(soloAudi.marche)).toBe(false);
    expect(f.fascePrezzo.length).toBeGreaterThan(0);
  });
});

describe("tutteLeScelte (home)", () => {
  it("mostra tutte le carrozzerie e tutte le marche anche senza auto", () => {
    const s = tutteLeScelte([]);
    expect(s.carrozzerie.map((c) => c.valore)).toEqual([...CARROZZERIE]);
    expect(s.carrozzerie.every((c) => c.conteggio === 0)).toBe(true);
    expect(s.marche.map((m) => m.valore)).toEqual([...MARCHE]);
  });

  it("mette prima le marche con auto e aggiunge quelle fuori elenco", () => {
    const base = AUTO_DEMO[0];
    const auto = [
      { ...base, id: "x1", marca: "Tesla" },
      { ...base, id: "x2", marca: "Tesla" },
      { ...base, id: "x3", marca: "Porsche" },
    ];
    const s = tutteLeScelte(auto);
    expect(s.marche.slice(0, 2)).toEqual([
      { valore: "Tesla", etichetta: "Tesla", conteggio: 2 },
      { valore: "Porsche", etichetta: "Porsche", conteggio: 1 },
    ]);
    expect(s.marche[2].valore).toBe("Fiat");
    expect(s.marche).toHaveLength(MARCHE.length + 1);
  });
});
