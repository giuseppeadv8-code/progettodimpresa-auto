import { z } from "zod";
import {
  ALIMENTAZIONI,
  CAMBI,
  CARROZZERIE,
  CLASSI,
  CONDIZIONI,
  STATI,
  STATI_GOMME,
  TRAZIONI,
  manutenzioniVuote,
  type Manutenzioni,
} from "./types";

const dataIso = z
  .string()
  .regex(/^\d{4}-\d{2}(-\d{2})?$/, "Data non valida")
  .nullable()
  .catch(null);
const kmOpz = z.number().int().nonnegative().nullable().catch(null);

export const manutenzioniSchema: z.ZodType<Manutenzioni> = z.object({
  tagliando: z.object({ km: kmOpz, data: dataIso }).catch({ km: null, data: null }),
  distribuzione: z
    .object({ fatto: z.boolean().nullable().catch(null), km: kmOpz, data: dataIso })
    .catch({ fatto: null, km: null, data: null }),
  gomme: z
    .object({
      fatto: z.boolean().nullable().catch(null),
      km: kmOpz,
      data: dataIso,
      stato: z.enum(STATI_GOMME).nullable().catch(null),
    })
    .catch({ fatto: null, km: null, data: null, stato: null }),
  olio: z.object({ km: kmOpz, data: dataIso }).catch({ km: null, data: null }),
  prossima: z
    .object({ descrizione: z.string().max(200).nullable().catch(null), km: kmOpz })
    .catch({ descrizione: null, km: null }),
});

export function leggiManutenzioni(valore: unknown): Manutenzioni {
  const r = manutenzioniSchema.safeParse(valore ?? {});
  return r.success ? r.data : manutenzioniVuote();
}

export const altroInterventoSchema = z.object({
  descrizione: z.string().trim().min(1).max(200),
  km: kmOpz,
  data: dataIso,
});

export const dannoSchema = z.object({
  descrizione: z.string().trim().min(1).max(300),
  zona: z.string().trim().max(100).catch(""),
  riparato: z.boolean().catch(false),
  foto_id: z.string().nullable().catch(null),
});

export function leggiLista<T>(schema: z.ZodType<T>, valore: unknown): T[] {
  if (!Array.isArray(valore)) return [];
  return valore.flatMap((v) => {
    const r = schema.safeParse(v);
    return r.success ? [r.data] : [];
  });
}

const intOpz = (min = 0, max = Number.MAX_SAFE_INTEGER) =>
  z.number().int().min(min).max(max).nullable();
const testoOpz = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((v) => (v ? v : null));

/** Dati che il form admin può salvare. Campi facoltativi finché l'auto è in bozza. */
export const autoModificaSchema = z.object({
  stato: z.enum(STATI),
  in_evidenza: z.boolean(),
  marca: testoOpz(60),
  modello: testoOpz(80),
  versione: testoOpz(120),
  descrizione: testoOpz(5000),
  prezzo: intOpz(0, 100_000_000_00),
  condizioni: z.enum(CONDIZIONI).nullable(),
  classe: z.enum(CLASSI).nullable(),
  cambio: z.enum(CAMBI).nullable(),
  carrozzeria: z.enum(CARROZZERIE).nullable(),
  immatricolazione_mese: intOpz(1, 12),
  immatricolazione_anno: intOpz(1950, 2100),
  potenza_kw: intOpz(1, 2000),
  potenza_cv: intOpz(1, 3000),
  trazione: z.enum(TRAZIONI).nullable(),
  km: intOpz(0, 5_000_000),
  alimentazione: z.enum(ALIMENTAZIONI).nullable(),
  posti: intOpz(1, 9),
  colore: testoOpz(60),
  porte: intOpz(1, 6),
  cilindrata: intOpz(1, 10_000),
  proprietari: intOpz(0, 50),
  neopatentati: z.boolean().nullable(),
  manutenzioni: manutenzioniSchema,
  altri_interventi: z.array(altroInterventoSchema).max(40),
  danni_presenti: z.boolean().nullable(),
  danni: z.array(dannoSchema).max(30),
  carfax_disponibile: z.boolean(),
  carfax_url: z.url().nullable().or(z.literal("").transform(() => null)),
  garanzia_attiva: z.boolean(),
  garanzia_durata: testoOpz(100),
  garanzia_copertura: testoOpz(1000),
  copertina_foto_id: z.string().nullable(),
});

export type AutoModifica = z.infer<typeof autoModificaSchema>;

/** Controlli per il pulsante "Pubblica" (docs/scheda-auto.md, Form admin). */
export function problemiPerPubblicare(
  a: Pick<AutoModifica, "marca" | "modello" | "prezzo" | "carfax_disponibile" | "carfax_url">,
  numeroFoto: number,
  haCopertina: boolean,
  fotoMinime: number,
): string[] {
  const problemi: string[] = [];
  if (!a.marca) problemi.push("Manca la marca");
  if (!a.modello) problemi.push("Manca il modello");
  if (a.prezzo == null) problemi.push("Manca il prezzo");
  if (numeroFoto < fotoMinime) problemi.push(`Servono almeno ${fotoMinime} foto (ora ${numeroFoto})`);
  if (numeroFoto > 0 && !haCopertina) problemi.push("Scegli la foto di copertina");
  if (a.carfax_disponibile && !a.carfax_url) problemi.push("Hai segnato il report Carfax ma manca il link");
  return problemi;
}
