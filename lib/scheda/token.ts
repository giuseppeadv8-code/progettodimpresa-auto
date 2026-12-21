import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Token per scaricare la scheda tecnica dopo aver lasciato i dati (modalità "con_dati").
 * Firma HMAC di slug + scadenza: niente stato sul server.
 */

const DURATA_MS = 30 * 60_000;

/** Chiave per le firme HMAC del sito (scheda tecnica, bozze delle valutazioni). */
export function segretoFirme(): string {
  const s = process.env.SCHEDA_TOKEN_SECRET ?? process.env.SUPABASE_SECRET_KEY;
  if (s) return s;
  if (process.env.NODE_ENV === "production") throw new Error("SCHEDA_TOKEN_SECRET mancante");
  return "solo-sviluppo-non-usare-in-produzione";
}

function firma(slug: string, scadenza: number, chiave: string): string {
  return createHmac("sha256", chiave).update(`${slug}.${scadenza}`).digest("base64url");
}

export function creaToken(slug: string, adesso = Date.now(), chiave = segretoFirme()): string {
  const scadenza = adesso + DURATA_MS;
  return `${scadenza}.${firma(slug, scadenza, chiave)}`;
}

export function verificaToken(slug: string, token: string | null, adesso = Date.now(), chiave = segretoFirme()): boolean {
  if (!token) return false;
  const [s, f] = token.split(".");
  const scadenza = Number(s);
  if (!Number.isFinite(scadenza) || !f || scadenza < adesso) return false;
  const atteso = Buffer.from(firma(slug, scadenza, chiave));
  const ricevuto = Buffer.from(f);
  return atteso.length === ricevuto.length && timingSafeEqual(atteso, ricevuto);
}
