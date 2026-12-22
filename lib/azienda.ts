/**
 * Dati dell'azienda. Quelli con `confermato: false` sono segnaposto (domanda aperta 12):
 * l'interfaccia li mostra come "da confermare" e non finiscono nei dati strutturati.
 */
export const AZIENDA = {
  ragioneSociale: "Progetto d'Impresa SRLS",
  /** Titolo del sito (tab del browser, anteprime condivise, Google). */
  titolo: "Progettodimpresa Automotive", // nome del sito (Giuseppe, 30/11/2026)
  /** Il marchio si scrive tutto attaccato, come nel logo (Giuseppe, 22/12/2026). Il nome legale resta ragioneSociale. */
  marchio: "Progettodimpresa",
  sottotitolo: "Automotive",
  referente: "Alessio Iovino",
  citta: "Alcamo",
  provincia: "TP",
  cap: "91011",
  regione: "Sicilia",
  indirizzo: { via: "Viale Italia, 15" as string | null, confermato: true }, // confermato da Giuseppe il 30/11/2026
  partitaIva: { valore: "02703950812" as string | null, confermato: true }, // da Giuseppe il 30/11/2026
  /**
   * "Orari di ufficio classici" (Giuseppe, 11/12/2026): lunedì-venerdì 9-13 e 15-18.
   * Per cambiarli basta modificare `testo` e `fasce`: li usano contatti, footer e dati strutturati.
   */
  orari: {
    testo: "Lunedì–venerdì 9:00–13:00 e 15:00–18:00" as string | null,
    breve: "Lun–ven 9–13 e 15–18",
    confermato: true,
    fasce: [
      { giorni: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], apre: "09:00", chiude: "13:00" },
      { giorni: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], apre: "15:00", chiude: "18:00" },
    ],
  },
  /**
   * Punto di Viale Italia su OpenStreetMap (il civico 15 non c'è nei dati OSM):
   * la mappa mostra la via, le indicazioni precise passano dal link a Google Maps con l'indirizzo completo.
   */
  mappa: { lat: 37.9771976, lng: 12.9562121 },
} as const;
