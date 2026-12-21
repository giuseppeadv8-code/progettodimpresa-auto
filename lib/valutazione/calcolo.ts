/**
 * Dalla stima di mercato (AI) alla cifra mostrata al cliente: si toglie il ribasso e si arrotonda
 * per difetto ai 100 €. Funzioni pure, tutte in centesimi interi.
 */
import type { Fiducia } from "./costanti";

const CENTO_EURO = 100_00;
/** Sotto o sopra questi valori la stima non è credibile e non si mostra. */
export const MINIMO_PLAUSIBILE = 300_00;
export const MASSIMO_PLAUSIBILE = 200_000_00;
/** Una forbice più larga di così vuol dire che l'AI non sa: meglio nessuna cifra. */
export const RAPPORTO_MASSIMO = 2.5;

export function euroInCentesimi(euro: number): number {
  return Math.round(euro * 100);
}

function perDifetto(centesimi: number): number {
  return Math.floor(centesimi / CENTO_EURO) * CENTO_EURO;
}

export function applicaRibasso(
  mercatoMin: number,
  mercatoMax: number,
  percentuale: number,
): { offertaMin: number; offertaMax: number } {
  const fattore = (100 - percentuale) / 100;
  const offertaMin = perDifetto(mercatoMin * fattore);
  const offertaMax = Math.max(offertaMin, perDifetto(mercatoMax * fattore));
  return { offertaMin, offertaMax };
}

export function stimaPlausibile(s: { mercatoMin: number; mercatoMax: number; fiducia: Fiducia }): boolean {
  const { mercatoMin, mercatoMax, fiducia } = s;
  if (fiducia === "nessuna") return false;
  if (!Number.isInteger(mercatoMin) || !Number.isInteger(mercatoMax)) return false;
  if (mercatoMin < MINIMO_PLAUSIBILE || mercatoMax > MASSIMO_PLAUSIBILE) return false;
  if (mercatoMax < mercatoMin) return false;
  return mercatoMax <= mercatoMin * RAPPORTO_MASSIMO;
}

/** Cosa vede il cliente: una forbice, solo "a partire da" se la fiducia è bassa, oppure niente. */
export type StimaMostrata =
  | { tipo: "intervallo"; min: number; max: number }
  | { tipo: "da"; min: number };

export function stimaDaMostrare(s: {
  offertaMin: number | null;
  offertaMax: number | null;
  fiducia: Fiducia | null;
}): StimaMostrata | null {
  if (s.offertaMin == null || s.offertaMax == null || !s.fiducia || s.fiducia === "nessuna") return null;
  if (s.fiducia === "bassa" || s.offertaMax === s.offertaMin) return { tipo: "da", min: s.offertaMin };
  return { tipo: "intervallo", min: s.offertaMin, max: s.offertaMax };
}
