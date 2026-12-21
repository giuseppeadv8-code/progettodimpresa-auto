import { z } from "zod";

export const TESTO_CONSENSO =
  "Ho letto l'informativa privacy e accetto che Progetto d'Impresa SRLS mi ricontatti per questa richiesta.";

const facoltativo = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

export const leadSchema = z.object({
  tipo: z.enum(["informazioni", "scheda_tecnica", "contatto", "valutazione"]),
  nome: z.string().trim().min(2, "Scrivi il tuo nome").max(120, "Nome troppo lungo"),
  telefono: z
    .string()
    .trim()
    .transform((v) => v.replace(/[^\d+]/g, ""))
    .pipe(
      z
        .string()
        .regex(/^\+?\d{6,15}$/, "Scrivi un numero di telefono valido, ad esempio 333 123 4567"),
    ),
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v ? v : null))
    .pipe(z.email("Email non valida").nullable()),
  messaggio: facoltativo(2000),
  auto_id: facoltativo(64),
  consenso_privacy: z.literal(true, { error: "Serve il consenso per poterti ricontattare" }),
  pagina: facoltativo(500),
  pagina_ingresso: facoltativo(500),
  referrer: facoltativo(500),
  utm_source: facoltativo(300),
  utm_medium: facoltativo(300),
  utm_campaign: facoltativo(300),
  utm_term: facoltativo(300),
  utm_content: facoltativo(300),
  fbclid: facoltativo(300),
  gclid: facoltativo(300),
});

export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;

/** Converte FormData in oggetto per lo schema (i campi della provenienza arrivano come hidden). */
export function formDataInLead(fd: FormData): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const [k, v] of fd.entries()) {
    if (typeof v === "string") o[k] = v;
  }
  o.consenso_privacy = fd.get("consenso_privacy") === "on" || fd.get("consenso_privacy") === "true";
  return o;
}

/** Errori per campo, in italiano, pronti per il form. */
export function erroriPerCampo(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const campo = String(issue.path[0] ?? "form");
    if (!out[campo]) out[campo] = issue.message;
  }
  return out;
}
