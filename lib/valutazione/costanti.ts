/**
 * Valutazione dell'auto del cliente: elenchi condivisi tra form, server e admin.
 * Decisioni del 21/12/2026: almeno 4 foto obbligatorie, vendita o permuta.
 */

export const INTENTI = ["vendita", "permuta"] as const;
export type Intento = (typeof INTENTI)[number];

export const CONDIZIONI_VALUTAZIONE = ["ottime", "buone", "discrete", "da_sistemare"] as const;
export type CondizioniValutazione = (typeof CONDIZIONI_VALUTAZIONE)[number];

export const FIDUCIE = ["alta", "media", "bassa", "nessuna"] as const;
export type Fiducia = (typeof FIDUCIE)[number];

export const STATI_PRATICA = ["nuova", "contattato", "offerta_fatta", "acquistata", "scartata"] as const;
export type StatoPratica = (typeof STATI_PRATICA)[number];

export const ETICHETTE_VALUTAZIONE = {
  intento: { vendita: "La vendo", permuta: "La do in permuta" },
  condizioni: {
    ottime: "Ottime",
    buone: "Buone",
    discrete: "Discrete",
    da_sistemare: "Da sistemare",
  },
  condizioniAiuto: {
    ottime: "Nessun difetto, interni curati",
    buone: "Qualche segno d'uso normale",
    discrete: "Graffi, piccole botte o usura evidente",
    da_sistemare: "Danni, guasti o lavori da fare",
  },
  fiducia: { alta: "Alta", media: "Media", bassa: "Bassa", nessuna: "Nessuna" },
  statoPratica: {
    nuova: "Da richiamare",
    contattato: "Contattato",
    offerta_fatta: "Offerta fatta",
    acquistata: "Acquistata",
    scartata: "Scartata",
  },
} as const;

/**
 * Caselle foto. Le prime 4 sono obbligatorie; in tutto al massimo 10 foto (una per casella).
 * Le chiavi diventano il nome del file nel bucket privato foto-valutazioni.
 */
export const CASELLE_FOTO = [
  { chiave: "ant", etichetta: "3/4 anteriore", aiuto: "Davanti e un lato insieme", obbligatoria: true },
  { chiave: "post", etichetta: "3/4 posteriore", aiuto: "Dietro e l'altro lato", obbligatoria: true },
  { chiave: "interni", etichetta: "Plancia e interni", aiuto: "Dal sedile posteriore o dalla portiera", obbligatoria: true },
  { chiave: "quadro", etichetta: "Quadro acceso con i km", aiuto: "Chilometri ben leggibili", obbligatoria: true },
  { chiave: "fiancata", etichetta: "Fiancata", aiuto: "Facoltativa", obbligatoria: false },
  { chiave: "sedili", etichetta: "Sedili posteriori", aiuto: "Facoltativa", obbligatoria: false },
  { chiave: "bagagliaio", etichetta: "Bagagliaio", aiuto: "Facoltativa", obbligatoria: false },
  { chiave: "gomme", etichetta: "Gomme", aiuto: "Facoltativa", obbligatoria: false },
  { chiave: "danno_1", etichetta: "Danno o difetto", aiuto: "Se c'è, meglio mostrarlo", obbligatoria: false },
  { chiave: "danno_2", etichetta: "Altro danno o difetto", aiuto: "Facoltativa", obbligatoria: false },
] as const;

export type ChiaveCasella = (typeof CASELLE_FOTO)[number]["chiave"];

export const CASELLE_OBBLIGATORIE = CASELLE_FOTO.filter((c) => c.obbligatoria).map((c) => c.chiave);

export function eCasellaValida(v: string): v is ChiaveCasella {
  return CASELLE_FOTO.some((c) => c.chiave === v);
}

export function etichettaCasella(chiave: string): string {
  return CASELLE_FOTO.find((c) => c.chiave === chiave)?.etichetta ?? chiave;
}

/** Lato lungo delle foto ridotte nel browser: sopra non serve né all'AI né ad Alessio. */
export const LATO_FOTO_VALUTAZIONE = 1600;
/** Peso massimo di una foto già ridotta (anche il limite del bucket). */
export const PESO_MASSIMO_FOTO = 2 * 1024 * 1024;
