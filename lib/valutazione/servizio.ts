import "server-only";
import { createHash } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { limitiValutazione, ribassoValutazione, supabaseConfigurato, urlAssoluto, valutazioneAiAttiva } from "@/lib/config";
import { salvaLead, tentaInvio } from "@/lib/lead/servizio";
import type { Lead } from "@/lib/lead/schema";
import { segretoFirme } from "@/lib/scheda/token";
import { supabaseServizio } from "@/lib/supabase/server";
import { stimaConAi } from "./ai";
import { elencoFoto, leggiFoto, type FotoArchiviata } from "./archivio-foto";
import { applicaRibasso, euroInCentesimi, stimaDaMostrare, stimaPlausibile, type StimaMostrata } from "./calcolo";
import { CASELLE_FOTO, CASELLE_OBBLIGATORIE, type Fiducia } from "./costanti";
import { riassuntoAuto, type ValutazionePerInvio } from "./riepilogo";
import { TESTO_CONSENSO_VALUTAZIONE, type DatiValutazione } from "./schema";

export type EsitoValutazione =
  | { ok: true; stima: StimaMostrata | null; motivi: string[] }
  | { ok: false; errore: "foto_mancanti" | "salvataggio"; caselleMancanti?: string[] };

type StimaStato = "in_attesa" | "pronta" | "non_disponibile" | "errore";

interface RisultatoStima {
  stima_stato: StimaStato;
  mercato_min: number | null;
  mercato_max: number | null;
  offerta_min: number | null;
  offerta_max: number | null;
  ribasso_percentuale: number | null;
  fiducia: Fiducia | null;
  motivazioni: Record<string, unknown>;
  modello_ai: string | null;
  errore: string | null;
}

const NESSUNA_STIMA: RisultatoStima = {
  stima_stato: "non_disponibile",
  mercato_min: null,
  mercato_max: null,
  offerta_min: null,
  offerta_max: null,
  ribasso_percentuale: null,
  fiducia: null,
  motivazioni: {},
  modello_ai: null,
  errore: null,
};

function usaDatabase(): boolean {
  return supabaseConfigurato() && Boolean(process.env.SUPABASE_SECRET_KEY);
}

/** L'IP non si salva mai in chiaro: serve solo a contare le richieste. */
export function hashIp(ip: string | null): string | null {
  if (!ip) return null;
  return createHash("sha256").update(`${segretoFirme()}:${ip}`).digest("hex").slice(0, 32);
}

/** Ordine come in lib/lead/servizio.ts: prima si salva il contatto, poi tutto il resto. */
export async function registraValutazione(
  dati: DatiValutazione,
  autoInteresse: { id: string; nome: string; slug: string } | null,
  ip: string | null,
): Promise<EsitoValutazione> {
  // 1. Le 4 foto obbligatorie devono essere già nel bucket
  const foto = await elencoFoto(dati.bozza);
  const presenti = new Set(foto.map((f) => f.casella));
  const mancanti = CASELLE_OBBLIGATORIE.filter((c) => !presenti.has(c));
  if (mancanti.length > 0) return { ok: false, errore: "foto_mancanti", caselleMancanti: mancanti };

  // 2. Lead subito, con l'invio all'app TAC rinviato a dopo la stima
  const lead: Lead = {
    tipo: "valutazione",
    nome: dati.nome,
    telefono: dati.telefono,
    email: dati.email,
    messaggio: riassuntoAuto(dati, dati.intento, autoInteresse?.nome ?? null),
    auto_id: autoInteresse?.id ?? null,
    consenso_privacy: true,
    pagina: dati.pagina,
    pagina_ingresso: dati.pagina_ingresso,
    referrer: dati.referrer,
    utm_source: dati.utm_source,
    utm_medium: dati.utm_medium,
    utm_campaign: dati.utm_campaign,
    utm_term: dati.utm_term,
    utm_content: dati.utm_content,
    fbclid: dati.fbclid,
    gclid: dati.gclid,
  };
  const salvato = await salvaLead(lead, autoInteresse?.nome ?? null, autoInteresse?.slug ?? null, {
    consensoTesto: TESTO_CONSENSO_VALUTAZIONE,
    rinviaInvio: true,
  });
  if (!salvato.ok) return { ok: false, errore: "salvataggio" };

  // 3. Riga della valutazione collegata al lead
  const ipHash = hashIp(ip);
  const riga = {
    lead_id: typeof salvato.id === "number" ? salvato.id : null,
    intento: dati.intento,
    auto_interesse_id: autoInteresse?.id ?? null,
    marca: dati.marca,
    modello: dati.modello,
    versione: dati.versione,
    immatricolazione_mese: dati.immatricolazione_mese,
    immatricolazione_anno: dati.immatricolazione_anno,
    km: dati.km,
    alimentazione: dati.alimentazione,
    cambio: dati.cambio,
    carrozzeria: dati.carrozzeria,
    condizioni: dati.condizioni,
    tagliandi_documentati: dati.tagliandi_documentati,
    proprietari: dati.proprietari,
    danni_note: dati.danni_note,
    targa: dati.targa,
    foto: ordinaFoto(foto).map((f) => ({ percorso: f.percorso, inquadratura: f.casella })),
    ip_hash: ipHash,
  };
  const id = await inserisciRiga(riga);

  // 4. Stima automatica, entro i limiti
  let risultato: RisultatoStima = NESSUNA_STIMA;
  if (valutazioneAiAttiva() && (await entroILimiti(ipHash))) {
    risultato = await calcolaStima(dati, foto);
  }
  await aggiornaRiga(id, risultato);

  // 5. Invio all'app TAC con la stima (se fallisce, il cron riprova)
  if (salvato.riga && id) {
    const perInvio: ValutazionePerInvio = { id, ...riga, ...risultato };
    const urlAuto = autoInteresse ? urlAssoluto(`/auto/${autoInteresse.slug}`) : null;
    await tentaInvio(salvato.riga, urlAuto, perInvio).catch((e) =>
      console.error("[valutazione] invio all'app TAC non riuscito", e),
    );
  }

  const stima = stimaDaMostrare({
    offertaMin: risultato.offerta_min,
    offertaMax: risultato.offerta_max,
    fiducia: risultato.fiducia,
  });
  const motivi = stima ? ((risultato.motivazioni.motivi_per_il_cliente as string[] | undefined) ?? []) : [];
  return { ok: true, stima, motivi: motivi.slice(0, 4).map((m) => m.slice(0, 200)) };
}

function ordinaFoto(foto: FotoArchiviata[]): FotoArchiviata[] {
  const posizione = (c: string) => CASELLE_FOTO.findIndex((x) => x.chiave === c);
  return [...foto].sort((a, b) => posizione(a.casella) - posizione(b.casella));
}

async function calcolaStima(dati: DatiValutazione, foto: FotoArchiviata[]): Promise<RisultatoStima> {
  let conContenuto: (FotoArchiviata & { contenuto: Buffer })[];
  try {
    conContenuto = await Promise.all(
      ordinaFoto(foto).map(async (f) => ({ ...f, contenuto: await leggiFoto(f.percorso) })),
    );
  } catch (e) {
    return { ...NESSUNA_STIMA, stima_stato: "errore", errore: `lettura foto: ${e instanceof Error ? e.message : e}` };
  }

  const esito = await stimaConAi(dati, conContenuto);
  if (!esito.ok) {
    console.error("[valutazione] stima automatica non riuscita:", esito.errore);
    return { ...NESSUNA_STIMA, stima_stato: "errore", errore: esito.errore };
  }

  const r = esito.risposta;
  const mercatoMin = euroInCentesimi(r.mercato_min_euro);
  const mercatoMax = euroInCentesimi(r.mercato_max_euro);
  const base = {
    mercato_min: mercatoMin >= 0 ? mercatoMin : null,
    mercato_max: mercatoMax >= 0 ? mercatoMax : null,
    fiducia: r.fiducia,
    motivazioni: {
      motivi_per_il_cliente: r.motivi_per_il_cliente,
      danni_visti: r.danni_visti,
      incongruenze: r.incongruenze,
      km_letti_dal_quadro: r.km_letti_dal_quadro,
      note_per_il_venditore: r.note_per_il_venditore,
    },
    modello_ai: esito.modello,
    errore: null,
  };

  if (!stimaPlausibile({ mercatoMin, mercatoMax, fiducia: r.fiducia })) {
    return { ...NESSUNA_STIMA, ...base, stima_stato: "non_disponibile" };
  }
  const ribasso = ribassoValutazione();
  const { offertaMin, offertaMax } = applicaRibasso(mercatoMin, mercatoMax, ribasso);
  return {
    ...base,
    stima_stato: "pronta",
    offerta_min: offertaMin,
    offerta_max: offertaMax,
    ribasso_percentuale: ribasso,
  };
}

async function entroILimiti(ipHash: string | null): Promise<boolean> {
  if (!usaDatabase()) return true;
  const { perIp, alGiorno } = limitiValutazione();
  const db = supabaseServizio();
  const ieri = new Date(Date.now() - 24 * 60 * 60_000).toISOString();
  // Si contano le stime già tentate nelle ultime 24 ore (la riga appena creata è ancora in_attesa).
  const giorno = await db
    .from("valutazione")
    .select("id", { count: "exact", head: true })
    .gte("creata_il", ieri)
    .in("stima_stato", ["pronta", "errore"]);
  if ((giorno.count ?? 0) >= alGiorno) return false;
  if (!ipHash) return true;
  const ip = await db
    .from("valutazione")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("creata_il", ieri)
    .in("stima_stato", ["pronta", "errore"]);
  return (ip.count ?? 0) < perIp;
}

async function inserisciRiga(riga: Record<string, unknown>): Promise<string | null> {
  if (!usaDatabase()) {
    if (process.env.NODE_ENV === "production") return null;
    const id = `prova-${Date.now()}`;
    await scriviProva({ id, evento: "creata", ...riga });
    return id;
  }
  const { data, error } = await supabaseServizio().from("valutazione").insert(riga).select("id").single();
  if (error || !data) {
    // Il lead è già salvato con l'auto nel messaggio: Alessio può richiamare lo stesso.
    console.error("[valutazione] salvataggio della riga non riuscito", error);
    return null;
  }
  return data.id as string;
}

async function aggiornaRiga(id: string | null, r: RisultatoStima): Promise<void> {
  if (!id) return;
  if (!usaDatabase()) {
    await scriviProva({ id, evento: "stima", ...r });
    return;
  }
  const { error } = await supabaseServizio().from("valutazione").update(r).eq("id", id);
  if (error) console.error("[valutazione] aggiornamento della stima non riuscito", error);
}

/** Modalità prova (Supabase non collegato, solo sviluppo): .data/valutazioni-prova.jsonl */
async function scriviProva(riga: Record<string, unknown>): Promise<void> {
  const cartella = path.join(process.cwd(), ".data");
  await mkdir(cartella, { recursive: true });
  await appendFile(
    path.join(cartella, "valutazioni-prova.jsonl"),
    `${JSON.stringify({ ...riga, scritta_il: new Date().toISOString() })}\n`,
    "utf8",
  );
}
