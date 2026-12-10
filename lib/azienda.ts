/**
 * Dati dell'azienda. Quelli con `confermato: false` sono segnaposto (domanda aperta 12):
 * l'interfaccia li mostra come "da confermare" e non finiscono nei dati strutturati.
 */
export const AZIENDA = {
  ragioneSociale: "Progetto d'Impresa SRLS",
  /** Titolo del sito (tab del browser, anteprime condivise, Google). */
  titolo: "Progetto d'Impresa Automotive", // nome del sito (Giuseppe, 30/11/2026)
  marchio: "Progetto d'Impresa",
  sottotitolo: "Automotive",
  referente: "Alessio Iovino",
  citta: "Alcamo",
  provincia: "TP",
  cap: "91011",
  regione: "Sicilia",
  indirizzo: { via: "Viale Italia, 15" as string | null, confermato: true }, // confermato da Giuseppe il 30/11/2026
  partitaIva: { valore: "02703950812" as string | null, confermato: true }, // da Giuseppe il 30/11/2026
  orari: { testo: null as string | null, confermato: false },
  /**
   * Punto di Viale Italia su OpenStreetMap (il civico 15 non c'è nei dati OSM):
   * la mappa mostra la via, le indicazioni precise passano dal link a Google Maps con l'indirizzo completo.
   */
  mappa: { lat: 37.9771976, lng: 12.9562121 },
} as const;
