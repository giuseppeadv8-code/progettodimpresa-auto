import type { StimaMostrata } from "./calcolo";

export interface StatoValutazione {
  stato: "vuoto" | "inviato" | "errore";
  errori: Record<string, string>;
  messaggio: string | null;
  /** null = nessuna cifra: l'esperto richiama con la valutazione. */
  stima: StimaMostrata | null;
  motivi: string[];
}

export const STATO_VALUTAZIONE_INIZIALE: StatoValutazione = {
  stato: "vuoto",
  errori: {},
  messaggio: null,
  stima: null,
  motivi: [],
};
