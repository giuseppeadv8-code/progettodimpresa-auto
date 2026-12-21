import "server-only";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { supabaseConfigurato } from "@/lib/config";
import { supabaseServizio } from "@/lib/supabase/server";
import { eCasellaValida, type ChiaveCasella } from "./costanti";

/**
 * Foto delle auto da valutare: bucket privato "foto-valutazioni" (una cartella per bozza,
 * un file per casella). Senza Supabase, solo in sviluppo, finiscono in .data/valutazioni/.
 */

export const BUCKET_VALUTAZIONI = "foto-valutazioni";

export type TipoFoto = "image/webp" | "image/jpeg";

export interface FotoArchiviata {
  casella: ChiaveCasella;
  percorso: string;
  tipo: TipoFoto;
}

const ESTENSIONE: Record<TipoFoto, string> = { "image/webp": "webp", "image/jpeg": "jpg" };

function usaDatabase(): boolean {
  return supabaseConfigurato() && Boolean(process.env.SUPABASE_SECRET_KEY);
}

function cartellaLocale(): string {
  return path.join(process.cwd(), ".data", "valutazioni");
}

/** Riconosce WebP e JPEG dai primi byte: il tipo dichiarato dal browser non basta. */
export function tipoDaiByte(b: Uint8Array): TipoFoto | null {
  if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "image/webp";
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  return null;
}

function daPercorso(nome: string, bozza: string): FotoArchiviata | null {
  const [base, est] = nome.split(".");
  if (!base || !eCasellaValida(base)) return null;
  const tipo: TipoFoto | null = est === "webp" ? "image/webp" : est === "jpg" ? "image/jpeg" : null;
  return tipo ? { casella: base, percorso: `${bozza}/${nome}`, tipo } : null;
}

/** Salva (o sostituisce) la foto di una casella. */
export async function salvaFoto(bozza: string, casella: ChiaveCasella, dati: Uint8Array, tipo: TipoFoto): Promise<string> {
  await eliminaFoto(bozza, casella);
  const nome = `${casella}.${ESTENSIONE[tipo]}`;
  if (usaDatabase()) {
    const { error } = await supabaseServizio()
      .storage.from(BUCKET_VALUTAZIONI)
      .upload(`${bozza}/${nome}`, dati, { contentType: tipo, upsert: true });
    if (error) throw new Error(error.message);
  } else {
    if (process.env.NODE_ENV === "production") throw new Error("Supabase non configurato");
    const cartella = path.join(cartellaLocale(), bozza);
    await mkdir(cartella, { recursive: true });
    await writeFile(path.join(cartella, nome), dati);
  }
  return `${bozza}/${nome}`;
}

export async function eliminaFoto(bozza: string, casella: ChiaveCasella): Promise<void> {
  const nomi = Object.values(ESTENSIONE).map((e) => `${casella}.${e}`);
  if (usaDatabase()) {
    await supabaseServizio().storage.from(BUCKET_VALUTAZIONI).remove(nomi.map((n) => `${bozza}/${n}`));
  } else {
    await Promise.all(nomi.map((n) => rm(path.join(cartellaLocale(), bozza, n), { force: true })));
  }
}

export async function elencoFoto(bozza: string): Promise<FotoArchiviata[]> {
  let nomi: string[] = [];
  if (usaDatabase()) {
    const { data, error } = await supabaseServizio().storage.from(BUCKET_VALUTAZIONI).list(bozza, { limit: 50 });
    if (error) throw new Error(error.message);
    nomi = (data ?? []).map((f) => f.name);
  } else {
    nomi = await readdir(path.join(cartellaLocale(), bozza)).catch(() => []);
  }
  return nomi.map((n) => daPercorso(n, bozza)).filter((f): f is FotoArchiviata => f !== null);
}

export async function leggiFoto(percorso: string): Promise<Buffer> {
  if (usaDatabase()) {
    const { data, error } = await supabaseServizio().storage.from(BUCKET_VALUTAZIONI).download(percorso);
    if (error || !data) throw new Error(error?.message ?? "foto non trovata");
    return Buffer.from(await data.arrayBuffer());
  }
  return readFile(path.join(cartellaLocale(), ...percorso.split("/")));
}
