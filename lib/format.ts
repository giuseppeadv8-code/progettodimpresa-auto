/** Formattazione solo per l'interfaccia. I dati restano interi (centesimi, km, kW). */

const euro = new Intl.NumberFormat("it-IT", {
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
  useGrouping: "always",
});
const intero = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0, useGrouping: "always" });

/** 1290000 → "12.900 €" */
export function formatPrezzo(centesimi: number | null | undefined): string {
  if (centesimi == null) return "Prezzo su richiesta";
  return `${euro.format(Math.round(centesimi / 100))} €`;
}

/** 148000 → "148.000 km" */
export function formatKm(km: number | null | undefined): string {
  if (km == null) return "—";
  return `${intero.format(km)} km`;
}

/** 148000 → "148.000" (senza unità, per colonne) */
export function formatNumero(n: number | null | undefined): string {
  if (n == null) return "—";
  return intero.format(n);
}

const KW_PER_CV = 0.73549875;

/** kW → CV, arrotondato all'intero. */
export function kwToCv(kw: number): number {
  return Math.round(kw / KW_PER_CV);
}

/** CV → kW, arrotondato all'intero. */
export function cvToKw(cv: number): number {
  return Math.round(cv * KW_PER_CV);
}

/** "85 kW (116 CV)" */
export function formatPotenza(kw: number | null, cv: number | null): string {
  if (kw == null && cv == null) return "—";
  const k = kw ?? cvToKw(cv as number);
  const c = cv ?? kwToCv(kw as number);
  return `${intero.format(k)} kW (${intero.format(c)} CV)`;
}

const MESI = [
  "gennaio",
  "febbraio",
  "marzo",
  "aprile",
  "maggio",
  "giugno",
  "luglio",
  "agosto",
  "settembre",
  "ottobre",
  "novembre",
  "dicembre",
];

/** (3, 2016) → "03/2016" */
export function formatImmatricolazione(mese: number | null, anno: number | null): string {
  if (anno == null) return "—";
  if (mese == null) return String(anno);
  return `${String(mese).padStart(2, "0")}/${anno}`;
}

/** (3, 2016) → "marzo 2016" */
export function formatImmatricolazioneEstesa(mese: number | null, anno: number | null): string {
  if (anno == null) return "—";
  if (mese == null) return String(anno);
  return `${MESI[mese - 1]} ${anno}`;
}

/** "2024-05-10" → "05/2024" (le manutenzioni si leggono per mese) */
export function formatDataMese(iso: string | null | undefined): string {
  if (!iso) return "—";
  const [anno, mese] = iso.split("-");
  if (!anno || !mese) return "—";
  return `${mese}/${anno}`;
}

/** "2026-11-28T10:30:00Z" → "28/11/2026" */
export function formatData(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Rome",
  }).format(d);
}

/** "2026-11-28T10:30:00Z" → "28/11/2026, 11:30" */
export function formatDataOra(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Rome",
  }).format(d);
}

/** Converte "12.900" o "12900,50" (euro scritti da una persona) in centesimi interi. */
export function euroToCentesimi(input: string): number | null {
  const pulito = input.replace(/[€\s]/g, "").replace(/\./g, "").replace(",", ".");
  if (pulito === "") return null;
  const n = Number(pulito);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

/** Converte "148.000" in 148000. */
export function testoToIntero(input: string): number | null {
  const pulito = input.replace(/[\s.]/g, "").replace(/km$/i, "");
  if (pulito === "") return null;
  const n = Number(pulito);
  if (!Number.isInteger(n) || n < 0) return null;
  return n;
}
