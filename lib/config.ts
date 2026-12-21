/**
 * Impostazioni lette dall'ambiente. I domini non si scrivono mai nel codice:
 * vedi CLAUDE.md (progettodimpresasrls.it oggi, progettodimpresa.it quando torna).
 */

function pulisci(v: string | undefined): string | null {
  const t = v?.trim();
  return t ? t : null;
}

export function siteUrl(): string {
  const url =
    pulisci(process.env.NEXT_PUBLIC_SITE_URL) ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}

export function urlAssoluto(percorso: string): string {
  return `${siteUrl()}${percorso.startsWith("/") ? percorso : `/${percorso}`}`;
}

/**
 * Numero WhatsApp in formato internazionale, solo cifre (es. 393331234567).
 * Il sito usa un solo numero ovunque (Giuseppe, 11/12/2026): WhatsApp è lo stesso numero di
 * NEXT_PUBLIC_TELEFONO. NEXT_PUBLIC_WHATSAPP_NUMERO resta solo come riserva se il telefono manca.
 */
export function numeroWhatsapp(): string | null {
  const daTelefono = cifreInternazionali(pulisci(process.env.NEXT_PUBLIC_TELEFONO));
  if (daTelefono) return daTelefono;
  const n = pulisci(process.env.NEXT_PUBLIC_WHATSAPP_NUMERO)?.replace(/\D/g, "");
  return n ? n : null;
}

/** "+39 392 876 0440", "0039 392…" o "392 876 0440" → "393928760440". Un numero italiano senza prefisso prende il 39. */
export function cifreInternazionali(numero: string | null): string | null {
  if (!numero) return null;
  let cifre = numero.replace(/\D/g, "");
  if (numero.trim().startsWith("00")) cifre = cifre.slice(2);
  else if (!numero.trim().startsWith("+")) cifre = `39${cifre}`;
  return cifre.length >= 8 ? cifre : null;
}

/** Telefono da mostrare e chiamare (es. "+39 333 123 4567"): lo stesso numero ovunque, anche per WhatsApp. */
export function telefono(): { mostrato: string; href: string } | null {
  const t = pulisci(process.env.NEXT_PUBLIC_TELEFONO);
  if (!t) return null;
  return { mostrato: t, href: `tel:${t.replace(/[^\d+]/g, "")}` };
}

export function supabaseConfigurato(): boolean {
  return Boolean(
    pulisci(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      pulisci(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
  );
}

/**
 * Scheda tecnica PDF: "con_dati" chiede nome e telefono (crea un lead),
 * "libera" la scarica subito. Domanda aperta 3, default con_dati.
 */
export function modalitaSchedaPdf(): "con_dati" | "libera" {
  return process.env.SCHEDA_PDF_MODALITA === "libera" ? "libera" : "con_dati";
}

/** Invio lead all'app TAC: pronto ma spento finché non c'è l'endpoint (domanda aperta 11). */
export function webhookTac(): { url: string; segreto: string | null } | null {
  const url = pulisci(process.env.TAC_WEBHOOK_URL);
  if (!url || process.env.TAC_WEBHOOK_ATTIVO !== "true") return null;
  return { url, segreto: pulisci(process.env.TAC_WEBHOOK_SECRET) };
}

/** Garanzia: nascosta finché Alessio non conferma durata e copertura per scritto (domanda aperta 4). */
export function garanziaConfermata(): boolean {
  return process.env.NEXT_PUBLIC_GARANZIA_CONFERMATA === "true";
}

/**
 * Valutazione dell'auto del cliente (decisioni del 21/12/2026). La stima automatica con Claude
 * parte solo con VALUTAZIONE_AI_ATTIVA=true; le credenziali le legge l'SDK (ANTHROPIC_API_KEY).
 * Spenta o senza credenziali: il cliente lascia dati e foto e Alessio lo richiama, senza cifra.
 */
export function valutazioneAiAttiva(): boolean {
  return process.env.VALUTAZIONE_AI_ATTIVA === "true";
}

function interoTra(v: string | undefined, predefinito: number, min: number, max: number): number {
  const n = Number(pulisci(v));
  return Number.isInteger(n) && n >= min && n <= max ? n : predefinito;
}

/** Quanto si toglie dalla stima di mercato prima di mostrarla (domanda aperta 17, default 20%). */
export function ribassoValutazione(): number {
  return interoTra(process.env.VALUTAZIONE_RIBASSO_PERCENTUALE, 20, 0, 60);
}

/** Limiti alle stime automatiche: ognuna costa qualche centesimo di AI. */
export function limitiValutazione(): { perIp: number; alGiorno: number } {
  return {
    perIp: interoTra(process.env.VALUTAZIONE_MAX_PER_IP, 3, 1, 100),
    alGiorno: interoTra(process.env.VALUTAZIONE_MAX_GIORNO, 50, 1, 10_000),
  };
}
