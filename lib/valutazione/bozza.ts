import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { segretoFirme } from "@/lib/scheda/token";

/**
 * Bozza di valutazione: la cartella delle foto nel bucket. Il server la crea al primo caricamento
 * e la firma, così nessuno può scrivere nelle cartelle di altri. Nessuno stato sul server.
 */

const DURATA_MS = 3 * 60 * 60_000;

function firma(bozza: string, scadenza: number, chiave: string): string {
  return createHmac("sha256", chiave).update(`valutazione.${bozza}.${scadenza}`).digest("base64url");
}

export function nuovaBozza(adesso = Date.now(), chiave = segretoFirme()): { bozza: string; token: string } {
  const bozza = randomUUID();
  const scadenza = adesso + DURATA_MS;
  return { bozza, token: `${scadenza}.${firma(bozza, scadenza, chiave)}` };
}

export function verificaBozza(
  bozza: string | null,
  token: string | null,
  adesso = Date.now(),
  chiave = segretoFirme(),
): boolean {
  if (!bozza || !token || !/^[0-9a-f-]{36}$/.test(bozza)) return false;
  const [s, f] = token.split(".");
  const scadenza = Number(s);
  if (!Number.isFinite(scadenza) || !f || scadenza < adesso) return false;
  const atteso = Buffer.from(firma(bozza, scadenza, chiave));
  const ricevuto = Buffer.from(f);
  return atteso.length === ricevuto.length && timingSafeEqual(atteso, ricevuto);
}
