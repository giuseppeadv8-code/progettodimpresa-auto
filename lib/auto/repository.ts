import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { supabaseConfigurato } from "@/lib/config";
import { supabasePubblico, urlPubblicoFoto } from "@/lib/supabase/server";
import { AUTO_DEMO } from "./demo";
import { rigaInAuto, type RigaAuto } from "./mappa";
import { ordinaPerVetrina } from "./logica";
import type { Auto } from "./types";

export const TAG_AUTO = "auto";

/**
 * Tutte le auto visibili al pubblico (disponibili, prenotate, vendute), ordine vetrina.
 * Senza Supabase usa le auto di prova (lib/auto/demo.ts).
 */
export async function autoPubbliche(): Promise<Auto[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG_AUTO);

  if (!supabaseConfigurato()) return ordinaPerVetrina(AUTO_DEMO);

  const { data, error } = await supabasePubblico()
    .from("auto")
    .select("*, foto!foto_auto_id_fkey(*)")
    .neq("stato", "bozza")
    .order("aggiornata_il", { ascending: false });

  if (error) throw new Error(`Lettura auto non riuscita: ${error.message}`);
  return ordinaPerVetrina((data as RigaAuto[]).map((r) => rigaInAuto(r, urlPubblicoFoto)));
}

export async function autoPerSlug(slug: string): Promise<Auto | null> {
  const tutte = await autoPubbliche();
  return tutte.find((a) => a.slug === slug) ?? null;
}

export function inModalitaProva(): boolean {
  return !supabaseConfigurato();
}
