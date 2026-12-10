import { formatDataMese, formatKm } from "@/lib/format";
import type { Auto, Foto, Stato } from "./types";
import { STANDARD_FOTO } from "./types";

/** "Audi A1 Sportback 1.6 TDI" */
export function nomeAuto(a: Pick<Auto, "marca" | "modello" | "versione">): string {
  return [a.marca, a.modello, a.versione].filter(Boolean).join(" ").trim();
}

/** "Audi A1" */
export function nomeBreve(a: Pick<Auto, "marca" | "modello">): string {
  return [a.marca, a.modello].filter(Boolean).join(" ").trim();
}

/** Testo → slug url: minuscolo, senza accenti, solo [a-z0-9-]. */
export function slugify(testo: string): string {
  return testo
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " e ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

/** Slug da marca-modello-versione-anno; se esiste già aggiunge -2, -3… */
export function creaSlug(
  a: Pick<Auto, "marca" | "modello" | "versione" | "immatricolazione_anno">,
  esistenti: Iterable<string> = [],
): string {
  const base =
    slugify([a.marca, a.modello, a.versione, a.immatricolazione_anno].filter(Boolean).join(" ")) ||
    "auto";
  const usati = new Set(esistenti);
  if (!usati.has(base)) return base;
  let i = 2;
  while (usati.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

/**
 * Regola del cambio prezzo (rispecchiata dal trigger SQL `auto_prima_di_aggiornare`):
 * - se il prezzo cambia, `aggiornata_il` va ad adesso (l'auto torna in cima);
 * - se scende, `prezzo_precedente` = vecchio prezzo ("Prezzo ribassato");
 * - se sale, `prezzo_precedente` si azzera.
 */
export function applicaCambioPrezzo(
  vecchio: Pick<Auto, "prezzo" | "prezzo_precedente" | "aggiornata_il">,
  nuovoPrezzo: number | null,
  adesso: Date = new Date(),
): Pick<Auto, "prezzo" | "prezzo_precedente" | "aggiornata_il"> {
  if (nuovoPrezzo === vecchio.prezzo) return { ...vecchio };
  let prezzo_precedente: number | null = null;
  if (vecchio.prezzo != null && nuovoPrezzo != null && nuovoPrezzo < vecchio.prezzo) {
    prezzo_precedente = vecchio.prezzo;
  }
  return { prezzo: nuovoPrezzo, prezzo_precedente, aggiornata_il: adesso.toISOString() };
}

export function prezzoRibassato(a: Pick<Auto, "prezzo" | "prezzo_precedente">): boolean {
  return a.prezzo != null && a.prezzo_precedente != null && a.prezzo < a.prezzo_precedente;
}

/** Foto ordinate; la copertina è quella scelta o, in mancanza, la prima. */
export function fotoOrdinate(a: Pick<Auto, "foto">): Foto[] {
  return [...a.foto].sort((x, y) => x.ordine - y.ordine);
}

export function copertina(a: Pick<Auto, "foto" | "copertina_foto_id">): Foto | null {
  const ordinate = fotoOrdinate(a);
  return ordinate.find((f) => f.id === a.copertina_foto_id) ?? ordinate[0] ?? null;
}

/** Etichetta dell'inquadratura dello standard (o null per foto extra). */
export function etichettaFoto(f: Pick<Foto, "inquadratura" | "didascalia">): string {
  if (f.didascalia) return f.didascalia;
  const s = STANDARD_FOTO.find((x) => x.chiave === f.inquadratura);
  return s?.etichetta ?? "Dettaglio";
}

export function eVisibile(stato: Stato): boolean {
  return stato !== "bozza";
}

/** Ordine vetrina: disponibili/prenotate per ultime aggiornate, vendute in fondo. */
export function ordinaPerVetrina<T extends Pick<Auto, "stato" | "aggiornata_il">>(lista: T[]): T[] {
  const peso = (s: Stato) => (s === "venduta" ? 1 : 0);
  return [...lista].sort(
    (a, b) =>
      peso(a.stato) - peso(b.stato) ||
      new Date(b.aggiornata_il).getTime() - new Date(a.aggiornata_il).getTime(),
  );
}

/** Auto simili: stessa carrozzeria o marca, prezzo vicino, esclusa quella corrente e le vendute. */
export function autoSimili(corrente: Auto, tutte: Auto[], quante = 3): Auto[] {
  const candidati = tutte.filter(
    (a) => a.id !== corrente.id && a.stato !== "venduta" && a.stato !== "bozza",
  );
  const punteggio = (a: Auto) => {
    let p = 0;
    if (a.carrozzeria && a.carrozzeria === corrente.carrozzeria) p += 3;
    if (a.marca === corrente.marca) p += 2;
    if (a.alimentazione && a.alimentazione === corrente.alimentazione) p += 1;
    if (a.prezzo != null && corrente.prezzo != null) {
      const diff = Math.abs(a.prezzo - corrente.prezzo) / Math.max(corrente.prezzo, 1);
      p += diff < 0.2 ? 2 : diff < 0.4 ? 1 : 0;
    }
    return p;
  };
  return candidati
    .map((a) => ({ a, p: punteggio(a) }))
    .sort(
      (x, y) =>
        y.p - x.p || new Date(y.a.aggiornata_il).getTime() - new Date(x.a.aggiornata_il).getTime(),
    )
    .slice(0, quante)
    .map((x) => x.a);
}

/* ------------------------------------------------------------------ */
/* Registro interventi: la "bolla di lavoro" e il righello dei km      */
/* ------------------------------------------------------------------ */

export interface VoceRegistro {
  id: string;
  voce: string;
  dettaglio: string | null;
  km: number | null;
  data: string | null;
  tipo: "intervento" | "previsto";
}

/** Raccoglie in un'unica lista le manutenzioni documentate, dalla più vecchia alla più recente. */
export function registroInterventi(a: Pick<Auto, "manutenzioni" | "altri_interventi">): VoceRegistro[] {
  const m = a.manutenzioni;
  const voci: VoceRegistro[] = [];

  if (m.distribuzione.fatto) {
    voci.push({
      id: "distribuzione",
      voce: "Distribuzione e pompa dell'acqua",
      dettaglio: null,
      km: m.distribuzione.km,
      data: m.distribuzione.data,
      tipo: "intervento",
    });
  }
  if (m.tagliando.km != null || m.tagliando.data) {
    voci.push({
      id: "tagliando",
      voce: "Ultimo tagliando",
      dettaglio: null,
      km: m.tagliando.km,
      data: m.tagliando.data,
      tipo: "intervento",
    });
  }
  if (m.olio.km != null || m.olio.data) {
    voci.push({
      id: "olio",
      voce: "Cambio olio",
      dettaglio: null,
      km: m.olio.km,
      data: m.olio.data,
      tipo: "intervento",
    });
  }
  if (m.gomme.fatto) {
    voci.push({
      id: "gomme",
      voce: "Gomme cambiate",
      dettaglio: null,
      km: m.gomme.km,
      data: m.gomme.data,
      tipo: "intervento",
    });
  }
  a.altri_interventi.forEach((x, i) => {
    voci.push({
      id: `altro-${i}`,
      voce: x.descrizione,
      dettaglio: null,
      km: x.km,
      data: x.data,
      tipo: "intervento",
    });
  });

  voci.sort((x, y) => {
    if (x.km != null && y.km != null && x.km !== y.km) return x.km - y.km;
    return (x.data ?? "").localeCompare(y.data ?? "");
  });

  if (m.prossima.descrizione || m.prossima.km != null) {
    voci.push({
      id: "prossima",
      voce: m.prossima.descrizione ?? "Prossima manutenzione",
      dettaglio: null,
      km: m.prossima.km,
      data: null,
      tipo: "previsto",
    });
  }
  return voci;
}

/** Testo breve per la card: l'intervento più importante con i suoi km. */
export function fattoInEvidenza(a: Pick<Auto, "manutenzioni" | "altri_interventi">): string | null {
  const m = a.manutenzioni;
  if (m.distribuzione.fatto && m.distribuzione.km != null) {
    return `Distribuzione fatta a ${formatKm(m.distribuzione.km)}`;
  }
  if (m.tagliando.km != null) return `Tagliando a ${formatKm(m.tagliando.km)}`;
  if (m.tagliando.data) return `Tagliando ${formatDataMese(m.tagliando.data)}`;
  if (m.gomme.fatto && m.gomme.km != null) return `Gomme nuove a ${formatKm(m.gomme.km)}`;
  return null;
}

export interface PuntoRighello {
  /** Gli interventi allo stesso punto (es. tagliando e cambio olio a 246.000 km) diventano un'unica tacca. */
  ids: string[];
  voci: string[];
  km: number;
  /** 0–1 lungo il righello, già distanziata perché ogni tacca resti toccabile */
  posizione: number;
  tipo: "intervento" | "previsto" | "oggi";
}

/** Distanza minima tra due tacche, in frazione della larghezza (~24 px a 390 px). */
export const DISTANZA_MINIMA_TACCHE = 0.075;

/**
 * Righello dei km: la scala parte poco prima del primo intervento (non da 0, altrimenti
 * su un'auto da 250.000 km tutti gli interventi finirebbero schiacciati a destra).
 */
export function righelloKm(a: Pick<Auto, "km" | "manutenzioni" | "altri_interventi">): {
  inizio: number;
  fondoScala: number;
  tacche: number[];
  punti: PuntoRighello[];
} {
  const voci = registroInterventi(a).filter((v) => v.km != null);
  const valori = [...voci.map((v) => v.km as number), ...(a.km != null ? [a.km] : [])];
  if (valori.length === 0) return { inizio: 0, fondoScala: 1, tacche: [], punti: [] };

  const minimo = Math.min(...valori);
  const massimo = Math.max(...valori, 1);
  const ampiezza = Math.max(massimo - minimo, massimo * 0.1);
  const passo = ampiezza > 150_000 ? 50_000 : ampiezza > 60_000 ? 25_000 : ampiezza > 25_000 ? 10_000 : 5_000;
  let inizio = Math.floor((minimo - ampiezza * 0.05) / passo) * passo;
  if (inizio <= passo) inizio = 0;
  const fondoScala = Math.max(Math.ceil((massimo + ampiezza * 0.04) / passo) * passo, inizio + passo);
  const tacche: number[] = [];
  for (let t = inizio; t <= fondoScala; t += passo) tacche.push(t);
  const pos = (km: number) => (km - inizio) / (fondoScala - inizio);

  // Raggruppa gli interventi allo stesso km (o quasi), poi aggiunge "oggi".
  const ordinate = [...voci].sort((x, y) => (x.km as number) - (y.km as number));
  const punti: PuntoRighello[] = [];
  for (const v of ordinate) {
    const ultimo = punti.at(-1);
    if (ultimo && ultimo.tipo !== "oggi" && pos(v.km as number) - pos(ultimo.km) < 0.02) {
      ultimo.ids.push(v.id);
      ultimo.voci.push(v.voce);
      if (v.tipo === "intervento") ultimo.tipo = "intervento";
      continue;
    }
    punti.push({ ids: [v.id], voci: [v.voce], km: v.km as number, posizione: pos(v.km as number), tipo: v.tipo });
  }
  if (a.km != null) {
    punti.push({ ids: ["oggi"], voci: ["Oggi"], km: a.km, posizione: pos(a.km), tipo: "oggi" });
  }
  punti.sort((x, y) => x.km - y.km || (x.tipo === "oggi" ? 1 : -1));
  distanzia(punti);
  return { inizio, fondoScala, tacche, punti };
}

/** Allontana le tacche troppo vicine, restando dentro 0–1 (le etichette dicono comunque i km esatti). */
function distanzia(punti: PuntoRighello[]) {
  const d = DISTANZA_MINIMA_TACCHE;
  for (let i = 1; i < punti.length; i++) {
    if (punti[i].posizione - punti[i - 1].posizione < d) punti[i].posizione = punti[i - 1].posizione + d;
  }
  const n = punti.length;
  if (n && punti[n - 1].posizione > 1) {
    punti[n - 1].posizione = 1;
    for (let i = n - 2; i >= 0; i--) {
      if (punti[i + 1].posizione - punti[i].posizione < d) punti[i].posizione = punti[i + 1].posizione - d;
    }
  }
  for (const p of punti) p.posizione = Math.min(1, Math.max(0, p.posizione));
}
