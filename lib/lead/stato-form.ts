export interface StatoForm {
  stato: "vuoto" | "inviato" | "errore";
  errori: Record<string, string>;
  messaggio: string | null;
  /** Solo per la scheda tecnica con dati: link per scaricare il PDF. */
  scarica: string | null;
}

export const STATO_INIZIALE: StatoForm = { stato: "vuoto", errori: {}, messaggio: null, scarica: null };
