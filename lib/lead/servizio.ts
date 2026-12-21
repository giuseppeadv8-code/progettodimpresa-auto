import "server-only";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { supabaseConfigurato, urlAssoluto, webhookTac } from "@/lib/config";
import { supabaseServizio } from "@/lib/supabase/server";
import type { Lead } from "./schema";
import { TESTO_CONSENSO } from "./schema";
import { bloccoWebhookValutazione, type ValutazionePerInvio } from "@/lib/valutazione/riepilogo";
import {
  TENTATIVI_MASSIMI,
  attesaProssimoTentativo,
  corpoWebhook,
  inviaWebhook,
  type LeadSalvato,
} from "./webhook";

export type EsitoSalvataggio =
  | { ok: true; id: number | string; riga: LeadSalvato | null }
  | { ok: false; errore: string };

export interface OpzioniSalvataggio {
  /** Testo del consenso mostrato nel form (default: quello dei moduli di contatto). */
  consensoTesto?: string;
  /**
   * Salva subito ma non invia: lo farà il chiamante con tentaInvio (es. dopo la stima della
   * valutazione). Se il chiamante si interrompe, il cron lo invia comunque dopo qualche minuto.
   */
  rinviaInvio?: boolean;
}

/** Margine prima che il cron prenda un lead con invio rinviato. */
const MARGINE_INVIO_RINVIATO_MS = 5 * 60_000;

/**
 * Salva il lead PRIMA di tutto (nessun contatto va perso), poi prova l'invio all'app TAC.
 * Se l'invio fallisce il lead resta "errore" e il cron lo riprova (app/api/cron/lead/route.ts).
 */
export async function salvaLead(
  lead: Lead,
  autoNome: string | null,
  autoSlug: string | null,
  opzioni: OpzioniSalvataggio = {},
): Promise<EsitoSalvataggio> {
  if (!supabaseConfigurato() || !process.env.SUPABASE_SECRET_KEY) {
    return salvaLeadSenzaDatabase(lead, autoNome);
  }

  const db = supabaseServizio();
  const webhook = webhookTac();
  const { data, error } = await db
    .from("lead")
    .insert({
      ...lead,
      auto_nome: autoNome,
      consenso_testo: opzioni.consensoTesto ?? TESTO_CONSENSO,
      stato_invio: webhook ? "in_attesa" : "disattivato",
      prossimo_tentativo_il:
        webhook && opzioni.rinviaInvio ? new Date(Date.now() + MARGINE_INVIO_RINVIATO_MS).toISOString() : null,
    })
    .select("*")
    .single();

  if (error || !data) {
    console.error("[lead] salvataggio non riuscito", error);
    return { ok: false, errore: "salvataggio" };
  }

  if (webhook && !opzioni.rinviaInvio) {
    await tentaInvio(data as LeadSalvato, autoSlug ? urlAssoluto(`/auto/${autoSlug}`) : null);
  }
  return { ok: true, id: data.id as number, riga: data as LeadSalvato };
}

export async function tentaInvio(
  lead: LeadSalvato,
  urlAuto: string | null,
  valutazione: ValutazionePerInvio | null = null,
): Promise<boolean> {
  const webhook = webhookTac();
  if (!webhook) return false;
  const db = supabaseServizio();
  const blocco = valutazione
    ? bloccoWebhookValutazione(valutazione, urlAssoluto(`/admin/valutazioni#v-${valutazione.id}`))
    : null;
  const esito = await inviaWebhook(webhook, corpoWebhook(lead, urlAuto, blocco));
  const tentativi = lead.tentativi + 1;

  if (esito.ok) {
    await db
      .from("lead")
      .update({ stato_invio: "inviato", inviato_il: new Date().toISOString(), tentativi, ultimo_errore: null, prossimo_tentativo_il: null })
      .eq("id", lead.id);
    return true;
  }

  console.error(`[lead ${lead.id}] invio all'app TAC non riuscito: ${esito.errore}`);
  await db
    .from("lead")
    .update({
      stato_invio: "errore",
      tentativi,
      ultimo_errore: esito.errore.slice(0, 500),
      prossimo_tentativo_il:
        tentativi >= TENTATIVI_MASSIMI ? null : new Date(Date.now() + attesaProssimoTentativo(tentativi)).toISOString(),
    })
    .eq("id", lead.id);
  return false;
}

/** Riprova gli invii falliti o in attesa il cui momento è arrivato. */
export async function riprovaInvii(): Promise<{ provati: number; inviati: number }> {
  if (!webhookTac() || !supabaseConfigurato()) return { provati: 0, inviati: 0 };
  const db = supabaseServizio();
  const { data, error } = await db
    .from("lead")
    .select("*, auto:auto_id(slug), valutazione(*)")
    .in("stato_invio", ["in_attesa", "errore"])
    .lt("tentativi", TENTATIVI_MASSIMI)
    .or(`prossimo_tentativo_il.is.null,prossimo_tentativo_il.lte.${new Date().toISOString()}`)
    .order("creato_il", { ascending: true })
    .limit(25);
  if (error) throw new Error(error.message);

  let inviati = 0;
  for (const riga of data ?? []) {
    const r = riga as { auto?: { slug?: string } | null; valutazione?: ValutazionePerInvio[] | null };
    const slug = r.auto?.slug;
    const valutazione = r.valutazione?.[0] ?? null;
    if (await tentaInvio(riga as LeadSalvato, slug ? urlAssoluto(`/auto/${slug}`) : null, valutazione)) inviati++;
  }
  return { provati: data?.length ?? 0, inviati };
}

/**
 * Modalità prova (Supabase non collegato): in sviluppo il lead finisce in .data/lead-prova.jsonl,
 * in produzione si rifiuta, così nessuno crede di aver scritto ad Alessio quando non è vero.
 */
async function salvaLeadSenzaDatabase(lead: Lead, autoNome: string | null): Promise<EsitoSalvataggio> {
  if (process.env.NODE_ENV === "production") {
    console.error("[lead] Supabase non configurato: lead NON salvato");
    return { ok: false, errore: "non_configurato" };
  }
  const cartella = path.join(process.cwd(), ".data");
  await mkdir(cartella, { recursive: true });
  const riga = { ...lead, auto_nome: autoNome, creato_il: new Date().toISOString() };
  await appendFile(path.join(cartella, "lead-prova.jsonl"), `${JSON.stringify(riga)}\n`, "utf8");
  return { ok: true, id: `prova-${Date.now()}`, riga: null };
}
