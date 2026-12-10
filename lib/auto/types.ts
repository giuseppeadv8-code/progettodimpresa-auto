/**
 * Modello dati della scheda auto. Unica fonte: docs/scheda-auto.md.
 * Prezzi in centesimi di euro interi; km, kW e CV interi.
 */

export const STATI = ["bozza", "disponibile", "prenotata", "venduta"] as const;
export type Stato = (typeof STATI)[number];

export const CONDIZIONI = ["usato", "km0", "aziendale", "nuovo"] as const;
export type Condizioni = (typeof CONDIZIONI)[number];

export const CLASSI = [
  "euro3",
  "euro4",
  "euro5",
  "euro6",
  "euro6b",
  "euro6c",
  "euro6d_temp",
  "euro6d",
  "euro6e",
] as const;
export type Classe = (typeof CLASSI)[number];

export const CAMBI = ["manuale", "automatico"] as const;
export type Cambio = (typeof CAMBI)[number];

export const CARROZZERIE = [
  "city_car",
  "berlina",
  "station_wagon",
  "suv",
  "monovolume",
  "coupe",
  "cabrio",
  "commerciale",
] as const;
export type Carrozzeria = (typeof CARROZZERIE)[number];

export const TRAZIONI = ["anteriore", "posteriore", "integrale"] as const;
export type Trazione = (typeof TRAZIONI)[number];

export const ALIMENTAZIONI = [
  "benzina",
  "diesel",
  "gpl",
  "metano",
  "ibrida",
  "ibrida_plugin",
  "elettrica",
] as const;
export type Alimentazione = (typeof ALIMENTAZIONI)[number];

export const STATI_GOMME = ["nuove", "buone", "da_cambiare"] as const;
export type StatoGomme = (typeof STATI_GOMME)[number];

export const ETICHETTE = {
  stato: {
    bozza: "Bozza",
    disponibile: "Disponibile",
    prenotata: "Prenotata",
    venduta: "Venduta",
  },
  condizioni: {
    usato: "Usato",
    km0: "Km 0",
    aziendale: "Aziendale",
    nuovo: "Nuovo",
  },
  classe: {
    euro3: "Euro 3",
    euro4: "Euro 4",
    euro5: "Euro 5",
    euro6: "Euro 6",
    euro6b: "Euro 6b",
    euro6c: "Euro 6c",
    euro6d_temp: "Euro 6d-TEMP",
    euro6d: "Euro 6d",
    euro6e: "Euro 6e",
  },
  cambio: { manuale: "Manuale", automatico: "Automatico" },
  carrozzeria: {
    city_car: "City car",
    berlina: "Berlina",
    station_wagon: "Station wagon",
    suv: "SUV",
    monovolume: "Monovolume",
    coupe: "Coupé",
    cabrio: "Cabrio",
    commerciale: "Commerciale",
  },
  trazione: { anteriore: "Anteriore", posteriore: "Posteriore", integrale: "Integrale" },
  alimentazione: {
    benzina: "Benzina",
    diesel: "Diesel",
    gpl: "GPL",
    metano: "Metano",
    ibrida: "Ibrida",
    ibrida_plugin: "Ibrida plug-in",
    elettrica: "Elettrica",
  },
  gomme: { nuove: "Nuove", buone: "Buone", da_cambiare: "Da cambiare" },
} as const;

/** Standard foto: stesso ordine su tutte le auto (docs/scheda-auto.md). */
export const STANDARD_FOTO = [
  { chiave: "ant_dx", etichetta: "3/4 anteriore destro", copertina: true },
  { chiave: "frontale", etichetta: "Frontale" },
  { chiave: "fianco_dx", etichetta: "Fiancata destra" },
  { chiave: "post_dx", etichetta: "3/4 posteriore destro" },
  { chiave: "retro", etichetta: "Retro" },
  { chiave: "post_sx", etichetta: "3/4 posteriore sinistro" },
  { chiave: "fianco_sx", etichetta: "Fiancata sinistra" },
  { chiave: "ant_sx", etichetta: "3/4 anteriore sinistro" },
  { chiave: "plancia", etichetta: "Plancia e volante" },
  { chiave: "quadro", etichetta: "Quadro strumenti acceso con i km" },
  { chiave: "sedili_ant", etichetta: "Sedili anteriori" },
  { chiave: "sedili_post", etichetta: "Sedili posteriori" },
  { chiave: "bagagliaio", etichetta: "Bagagliaio" },
  { chiave: "motore", etichetta: "Vano motore" },
  { chiave: "gomme", etichetta: "Gomme (battistrada)" },
] as const;

export type ChiaveFoto = (typeof STANDARD_FOTO)[number]["chiave"];

export const FOTO_MINIME_PER_PUBBLICARE = 6;

export interface Foto {
  id: string;
  /** URL pubblico già ridimensionato (WebP). null = segnaposto. */
  url: string | null;
  larghezza: number;
  altezza: number;
  ordine: number;
  /** Inquadratura dello standard, se la foto ne occupa una. */
  inquadratura: ChiaveFoto | null;
  didascalia: string | null;
  /** Solo per foto di terzi con licenza libera (es. foto di esempio da Wikimedia Commons). */
  credito?: CreditoFoto | null;
}

export interface CreditoFoto {
  autore: string;
  licenza: string;
  licenzaUrl: string | null;
  fonte: string;
}

export interface InterventoFisso {
  fatto: boolean | null;
  km: number | null;
  /** ISO yyyy-mm-dd */
  data: string | null;
}

export interface Manutenzioni {
  tagliando: { km: number | null; data: string | null };
  distribuzione: InterventoFisso;
  gomme: InterventoFisso & { stato: StatoGomme | null };
  olio: { km: number | null; data: string | null };
  prossima: { descrizione: string | null; km: number | null };
}

export interface AltroIntervento {
  descrizione: string;
  km: number | null;
  data: string | null;
}

export interface Danno {
  descrizione: string;
  zona: string;
  riparato: boolean;
  foto_id: string | null;
}

export interface Auto {
  id: string;
  slug: string;
  stato: Stato;
  in_evidenza: boolean;

  marca: string;
  modello: string;
  versione: string | null;
  descrizione: string | null;

  prezzo: number | null; // centesimi
  prezzo_precedente: number | null; // centesimi

  condizioni: Condizioni | null;
  classe: Classe | null;
  cambio: Cambio | null;
  carrozzeria: Carrozzeria | null;
  immatricolazione_mese: number | null;
  immatricolazione_anno: number | null;
  potenza_kw: number | null;
  potenza_cv: number | null;
  trazione: Trazione | null;
  km: number | null;
  alimentazione: Alimentazione | null;
  posti: number | null;

  colore: string | null;
  porte: number | null;
  cilindrata: number | null;
  proprietari: number | null;
  neopatentati: boolean | null;

  manutenzioni: Manutenzioni;
  altri_interventi: AltroIntervento[];
  danni_presenti: boolean | null;
  danni: Danno[];

  carfax_disponibile: boolean;
  carfax_url: string | null;

  garanzia_attiva: boolean;
  garanzia_durata: string | null;
  garanzia_copertura: string | null;

  copertina_foto_id: string | null;
  foto: Foto[];

  creata_il: string;
  aggiornata_il: string;
  modificata_il: string;
  venduta_il: string | null;
}

export function manutenzioniVuote(): Manutenzioni {
  return {
    tagliando: { km: null, data: null },
    distribuzione: { fatto: null, km: null, data: null },
    gomme: { fatto: null, km: null, data: null, stato: null },
    olio: { km: null, data: null },
    prossima: { descrizione: null, km: null },
  };
}

export const STATI_PUBBLICI: readonly Stato[] = ["disponibile", "prenotata", "venduta"];
