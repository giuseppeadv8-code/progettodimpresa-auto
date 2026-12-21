import "server-only";
import { supabaseConfigurato } from "@/lib/config";
import { supabaseUtente, urlPubblicoFoto } from "@/lib/supabase/server";
import { rigaInAuto, type RigaAuto } from "@/lib/auto/mappa";
import type { Auto } from "@/lib/auto/types";

export type Accesso =
  | { stato: "non_configurato" }
  | { stato: "anonimo" }
  | { stato: "non_abilitato"; email: string | null }
  | { stato: "admin"; email: string | null; userId: string };

/** Chi sta usando l'area admin. Legge i cookie: da usare dentro <Suspense>. */
export async function accessoCorrente(): Promise<Accesso> {
  if (!supabaseConfigurato()) return { stato: "non_configurato" };
  const db = await supabaseUtente();
  const { data } = await db.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { stato: "anonimo" };
  const email = (data?.claims?.email as string | undefined) ?? null;
  const { data: riga } = await db.from("admin_utenti").select("user_id").eq("user_id", userId).maybeSingle();
  if (!riga) return { stato: "non_abilitato", email };
  return { stato: "admin", email, userId };
}

const SELEZIONE = "*, foto!foto_auto_id_fkey(id, percorso, larghezza, altezza, ordine, inquadratura, didascalia)";

export async function elencoAutoAdmin(): Promise<Auto[]> {
  const db = await supabaseUtente();
  const { data, error } = await db.from("auto").select(SELEZIONE).order("aggiornata_il", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as RigaAuto[]).map((r) => rigaInAuto(r, urlPubblicoFoto));
}

export async function autoAdmin(id: string): Promise<Auto | null> {
  const db = await supabaseUtente();
  const { data, error } = await db.from("auto").select(SELEZIONE).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? rigaInAuto(data as RigaAuto, urlPubblicoFoto) : null;
}

export interface LeadAdmin {
  id: number;
  creato_il: string;
  tipo: string;
  nome: string;
  telefono: string;
  email: string | null;
  messaggio: string | null;
  auto_id: string | null;
  auto_nome: string | null;
  pagina: string | null;
  pagina_ingresso: string | null;
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  fbclid: string | null;
  gclid: string | null;
  stato_invio: string;
  tentativi: number;
  ultimo_errore: string | null;
  auto: { slug: string } | null;
}

export async function elencoLead(limite = 200): Promise<LeadAdmin[]> {
  const db = await supabaseUtente();
  const { data, error } = await db
    .from("lead")
    .select("*, auto:auto_id(slug)")
    .order("creato_il", { ascending: false })
    .limit(limite);
  if (error) throw new Error(error.message);
  return data as LeadAdmin[];
}

/** "Facebook (cpc, saldi)", "Google Ads", "da google.com", "Diretto". */
export function descriviProvenienza(l: Pick<LeadAdmin, "utm_source" | "utm_medium" | "utm_campaign" | "fbclid" | "gclid" | "referrer">): string {
  if (l.utm_source) {
    const extra = [l.utm_medium, l.utm_campaign].filter(Boolean).join(", ");
    return extra ? `${l.utm_source} (${extra})` : l.utm_source;
  }
  if (l.gclid) return "Google Ads";
  if (l.fbclid) return "Facebook / Instagram";
  if (l.referrer) {
    try {
      return `da ${new URL(l.referrer).hostname.replace(/^www\./, "")}`;
    } catch {
      return l.referrer;
    }
  }
  return "Diretto (link o WhatsApp)";
}

export interface ValutazioneAdmin {
  id: string;
  creata_il: string;
  lead_id: number | null;
  intento: "vendita" | "permuta";
  marca: string;
  modello: string;
  versione: string | null;
  immatricolazione_mese: number | null;
  immatricolazione_anno: number;
  km: number;
  alimentazione: string;
  cambio: string;
  carrozzeria: string | null;
  condizioni: string;
  tagliandi_documentati: boolean | null;
  proprietari: number | null;
  danni_note: string | null;
  targa: string | null;
  foto: { percorso: string; inquadratura: string; url: string | null }[];
  stima_stato: string;
  mercato_min: number | null;
  mercato_max: number | null;
  offerta_min: number | null;
  offerta_max: number | null;
  ribasso_percentuale: number | null;
  fiducia: string | null;
  motivazioni: {
    motivi_per_il_cliente?: string[];
    danni_visti?: string[];
    incongruenze?: string[];
    km_letti_dal_quadro?: number | null;
    note_per_il_venditore?: string;
  };
  errore: string | null;
  stato_pratica: string;
  note_interne: string | null;
  lead: { nome: string; telefono: string; email: string | null; utm_source: string | null; utm_medium: string | null; utm_campaign: string | null; fbclid: string | null; gclid: string | null; referrer: string | null } | null;
  auto_interesse: { slug: string; marca: string | null; modello: string | null } | null;
}

/** Valutazioni dal più recente, con link firmati (1 ora) alle foto del bucket privato. */
export async function elencoValutazioni(limite = 100): Promise<ValutazioneAdmin[]> {
  const db = await supabaseUtente();
  const { data, error } = await db
    .from("valutazione")
    .select(
      "*, lead:lead_id(nome, telefono, email, utm_source, utm_medium, utm_campaign, fbclid, gclid, referrer), auto_interesse:auto_interesse_id(slug, marca, modello)",
    )
    .order("creata_il", { ascending: false })
    .limit(limite);
  if (error) throw new Error(error.message);
  const righe = (data ?? []) as (Omit<ValutazioneAdmin, "foto"> & { foto: { percorso: string; inquadratura: string }[] })[];

  const percorsi = righe.flatMap((r) => r.foto.map((f) => f.percorso));
  const firmati = new Map<string, string>();
  if (percorsi.length > 0) {
    const { data: link } = await db.storage.from("foto-valutazioni").createSignedUrls(percorsi, 3600);
    for (const l of link ?? []) if (l.path && l.signedUrl) firmati.set(l.path, l.signedUrl);
  }
  return righe.map((r) => ({ ...r, foto: r.foto.map((f) => ({ ...f, url: firmati.get(f.percorso) ?? null })) }));
}
