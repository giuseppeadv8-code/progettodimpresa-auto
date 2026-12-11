import type { Alimentazione, Auto, Cambio, Carrozzeria } from "./types";
import { CARROZZERIE, ETICHETTE } from "./types";
import { MARCHE } from "./marche";
import { ordinaPerVetrina } from "./logica";

export type Ordinamento = "recenti" | "prezzo_asc" | "prezzo_desc" | "km_asc" | "anno_desc";

export const ORDINAMENTI: { valore: Ordinamento; etichetta: string }[] = [
  { valore: "recenti", etichetta: "Ultime aggiornate" },
  { valore: "prezzo_asc", etichetta: "Prezzo più basso" },
  { valore: "prezzo_desc", etichetta: "Prezzo più alto" },
  { valore: "km_asc", etichetta: "Meno km" },
  { valore: "anno_desc", etichetta: "Più recenti di immatricolazione" },
];

export interface Filtri {
  marca: string | null;
  carrozzeria: Carrozzeria | null;
  alimentazione: Alimentazione | null;
  cambio: Cambio | null;
  /** prezzo massimo in euro interi (non centesimi: è un valore da URL) */
  prezzoMax: number | null;
  neopatentati: boolean;
  ordine: Ordinamento;
}

export const FILTRI_VUOTI: Filtri = {
  marca: null,
  carrozzeria: null,
  alimentazione: null,
  cambio: null,
  prezzoMax: null,
  neopatentati: false,
  ordine: "recenti",
};

type ParamLike = { get(nome: string): string | null };

function scegli<T extends string>(valore: string | null, ammessi: readonly T[]): T | null {
  return valore && (ammessi as readonly string[]).includes(valore) ? (valore as T) : null;
}

export function leggiFiltri(params: ParamLike): Filtri {
  const prezzo = Number(params.get("prezzo"));
  return {
    marca: params.get("marca") || null,
    carrozzeria: scegli(params.get("carrozzeria"), Object.keys(ETICHETTE.carrozzeria) as Carrozzeria[]),
    alimentazione: scegli(
      params.get("alimentazione"),
      Object.keys(ETICHETTE.alimentazione) as Alimentazione[],
    ),
    cambio: scegli(params.get("cambio"), Object.keys(ETICHETTE.cambio) as Cambio[]),
    prezzoMax: Number.isFinite(prezzo) && prezzo > 0 ? Math.round(prezzo) : null,
    neopatentati: params.get("neopatentati") === "1",
    ordine:
      scegli(
        params.get("ordine"),
        ORDINAMENTI.map((o) => o.valore),
      ) ?? "recenti",
  };
}

export function scriviFiltri(f: Filtri): URLSearchParams {
  const p = new URLSearchParams();
  if (f.marca) p.set("marca", f.marca);
  if (f.carrozzeria) p.set("carrozzeria", f.carrozzeria);
  if (f.alimentazione) p.set("alimentazione", f.alimentazione);
  if (f.cambio) p.set("cambio", f.cambio);
  if (f.prezzoMax) p.set("prezzo", String(f.prezzoMax));
  if (f.neopatentati) p.set("neopatentati", "1");
  if (f.ordine !== "recenti") p.set("ordine", f.ordine);
  return p;
}

export function contaFiltriAttivi(f: Filtri): number {
  return [f.marca, f.carrozzeria, f.alimentazione, f.cambio, f.prezzoMax, f.neopatentati || null].filter(
    Boolean,
  ).length;
}

export function applicaFiltri(auto: Auto[], f: Filtri): Auto[] {
  const filtrate = auto.filter(
    (a) =>
      (!f.marca || a.marca === f.marca) &&
      (!f.carrozzeria || a.carrozzeria === f.carrozzeria) &&
      (!f.alimentazione || a.alimentazione === f.alimentazione) &&
      (!f.cambio || a.cambio === f.cambio) &&
      (!f.prezzoMax || (a.prezzo != null && a.prezzo <= f.prezzoMax * 100)) &&
      (!f.neopatentati || a.neopatentati === true),
  );
  return ordina(filtrate, f.ordine);
}

export function ordina(auto: Auto[], ordine: Ordinamento): Auto[] {
  const nulliInFondo = (x: number | null, y: number | null, dir: 1 | -1) => {
    if (x == null && y == null) return 0;
    if (x == null) return 1;
    if (y == null) return -1;
    return (x - y) * dir;
  };
  switch (ordine) {
    case "prezzo_asc":
      return [...auto].sort((a, b) => nulliInFondo(a.prezzo, b.prezzo, 1));
    case "prezzo_desc":
      return [...auto].sort((a, b) => nulliInFondo(a.prezzo, b.prezzo, -1));
    case "km_asc":
      return [...auto].sort((a, b) => nulliInFondo(a.km, b.km, 1));
    case "anno_desc":
      return [...auto].sort((a, b) =>
        nulliInFondo(
          a.immatricolazione_anno != null ? a.immatricolazione_anno * 12 + (a.immatricolazione_mese ?? 0) : null,
          b.immatricolazione_anno != null ? b.immatricolazione_anno * 12 + (b.immatricolazione_mese ?? 0) : null,
          -1,
        ),
      );
    default:
      return ordinaPerVetrina(auto);
  }
}

export interface Opzione {
  valore: string;
  etichetta: string;
  conteggio: number;
}

export interface Faccette {
  marche: Opzione[];
  carrozzerie: Opzione[];
  alimentazioni: Opzione[];
  cambi: Opzione[];
  /** fasce di prezzo massimo in euro, solo quelle che dividono davvero le auto */
  fascePrezzo: number[];
  neopatentati: number;
}

function conta<K extends string>(
  auto: Auto[],
  chiave: (a: Auto) => K | null,
  etichetta: (k: K) => string,
): Opzione[] {
  const mappa = new Map<K, number>();
  for (const a of auto) {
    const k = chiave(a);
    if (k) mappa.set(k, (mappa.get(k) ?? 0) + 1);
  }
  return [...mappa.entries()]
    .map(([valore, conteggio]) => ({ valore, etichetta: etichetta(valore), conteggio }))
    .sort((a, b) => a.etichetta.localeCompare(b.etichetta, "it"));
}

/**
 * Valori disponibili per ogni filtro. Con ~10 auto i filtri devono essere leggeri:
 * un filtro con un solo valore non serve e l'interfaccia lo nasconde (vedi `filtroUtile`).
 */
export function calcolaFaccette(auto: Auto[]): Faccette {
  const prezzi = auto.map((a) => a.prezzo).filter((p): p is number => p != null);
  const fasce = [5_000, 8_000, 10_000, 15_000, 20_000, 30_000].filter((soglia) => {
    const sotto = prezzi.filter((p) => p <= soglia * 100).length;
    return sotto > 0 && sotto < prezzi.length;
  });
  return {
    marche: conta(auto, (a) => a.marca, (k) => k),
    carrozzerie: conta(auto, (a) => a.carrozzeria, (k) => ETICHETTE.carrozzeria[k]),
    alimentazioni: conta(auto, (a) => a.alimentazione, (k) => ETICHETTE.alimentazione[k]),
    cambi: conta(auto, (a) => a.cambio, (k) => ETICHETTE.cambio[k]),
    fascePrezzo: fasce,
    neopatentati: auto.filter((a) => a.neopatentati === true).length,
  };
}

/**
 * Per la scelta "da dove partire" in home: tutte le carrozzerie e tutte le marche dell'elenco,
 * anche a 0 auto, così chi guarda vede subito cosa si può trovare (Giuseppe, 11/12/2026).
 * Carrozzerie nell'ordine dell'elenco; marche prima quelle con più auto, poi nell'ordine di MARCHE.
 * Una marca che non è nell'elenco ma ha auto in vendita compare lo stesso.
 */
export function tutteLeScelte(auto: Auto[]): { marche: Opzione[]; carrozzerie: Opzione[] } {
  const perCarrozzeria = new Map(conta(auto, (a) => a.carrozzeria, (k) => k).map((o) => [o.valore, o.conteggio]));
  const perMarca = new Map(conta(auto, (a) => a.marca, (k) => k).map((o) => [o.valore, o.conteggio]));
  const nomi = [...new Set<string>([...MARCHE, ...perMarca.keys()])];
  const posizione = (m: string) => {
    const i = (MARCHE as readonly string[]).indexOf(m);
    return i === -1 ? MARCHE.length : i;
  };
  return {
    carrozzerie: CARROZZERIE.map((c) => ({
      valore: c,
      etichetta: ETICHETTE.carrozzeria[c],
      conteggio: perCarrozzeria.get(c) ?? 0,
    })),
    marche: nomi
      .map((m) => ({ valore: m, etichetta: m, conteggio: perMarca.get(m) ?? 0 }))
      .sort((a, b) => b.conteggio - a.conteggio || posizione(a.valore) - posizione(b.valore)),
  };
}

export function filtroUtile(opzioni: Opzione[]): boolean {
  return opzioni.length > 1;
}
