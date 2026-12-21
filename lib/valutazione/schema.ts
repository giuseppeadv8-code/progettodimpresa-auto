import { z } from "zod";
import { ALIMENTAZIONI, CAMBI, CARROZZERIE } from "@/lib/auto/types";
import { leadSchema } from "@/lib/lead/schema";
import { testoToIntero } from "@/lib/format";
import { CONDIZIONI_VALUTAZIONE, INTENTI } from "./costanti";

/** Salvato con il lead: cita la stima automatica, che usa un servizio esterno (privacy). */
export const TESTO_CONSENSO_VALUTAZIONE =
  "Ho letto l'informativa privacy e accetto che Progetto d'Impresa SRLS usi dati e foto per una stima automatica della mia auto e mi ricontatti per la valutazione.";

const vuotoInNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);

const testoFacoltativo = (max: number) =>
  z.preprocess(vuotoInNull, z.string().trim().max(max).nullable().default(null));

const annoMassimo = () => new Date().getFullYear() + 1;

/** Dati dell'auto: gli stessi elenchi della scheda auto, così niente "Diesel" scritto in tre modi. */
export const autoValutazioneSchema = z.object({
  marca: z.string().trim().min(1, "Scegli la marca").max(60),
  modello: z.string().trim().min(1, "Scrivi il modello").max(80, "Modello troppo lungo"),
  versione: testoFacoltativo(120),
  immatricolazione_mese: z.preprocess(
    vuotoInNull,
    z.coerce.number().int().min(1).max(12).nullable().default(null),
  ),
  immatricolazione_anno: z.coerce
    .number({ error: "Scegli l'anno" })
    .int("Scegli l'anno")
    .min(1950, "Anno non valido")
    .refine((a) => a <= annoMassimo(), "Anno non valido"),
  km: z
    .string({ error: "Scrivi i chilometri" })
    .transform((v) => testoToIntero(v))
    .pipe(
      z
        .number({ error: "Scrivi i chilometri, solo numeri" })
        .int()
        .min(0)
        .max(2_000_000, "Chilometri non validi"),
    ),
  alimentazione: z.enum(ALIMENTAZIONI, { error: "Scegli l'alimentazione" }),
  cambio: z.enum(CAMBI, { error: "Scegli il cambio" }),
  carrozzeria: z.preprocess(vuotoInNull, z.enum(CARROZZERIE).nullable().default(null)),
  condizioni: z.enum(CONDIZIONI_VALUTAZIONE, { error: "Scegli le condizioni" }),
  tagliandi_documentati: z
    .enum(["si", "no", ""])
    .optional()
    .transform((v) => (v === "si" ? true : v === "no" ? false : null)),
  proprietari: z.preprocess(vuotoInNull, z.coerce.number().int().min(1).max(20).nullable().default(null)),
  danni_note: testoFacoltativo(2000),
  targa: z.preprocess(
    (v) => (typeof v === "string" ? v.replace(/[\s-]/g, "").toUpperCase() : v),
    z
      .string()
      .max(10)
      .refine((v) => v === "" || /^[A-Z0-9]{5,8}$/.test(v), "Targa non valida")
      .transform((v) => (v === "" ? null : v))
      .nullable()
      .default(null),
  ),
});

/** Contatti e provenienza: gli stessi controlli degli altri moduli (lib/lead/schema.ts). */
const contattiSchema = leadSchema.omit({ tipo: true, auto_id: true, messaggio: true });

export const valutazioneSchema = autoValutazioneSchema.extend(contattiSchema.shape).extend({
  intento: z.enum(INTENTI, { error: "Dicci se vuoi venderla o darla in permuta" }),
  auto_interesse_id: testoFacoltativo(64),
  bozza: z.uuid("Carica le foto dell'auto"),
  bozza_token: z.string().min(10, "Carica le foto dell'auto").max(200),
});

export type DatiAutoValutazione = z.output<typeof autoValutazioneSchema>;
export type DatiValutazione = z.output<typeof valutazioneSchema>;
