"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { creaSlug } from "@/lib/auto/logica";
import { TAG_AUTO } from "@/lib/auto/repository";
import { autoModificaSchema, problemiPerPubblicare } from "@/lib/auto/schema";
import { FOTO_MINIME_PER_PUBBLICARE, STANDARD_FOTO, STATI } from "@/lib/auto/types";
import { supabaseUtente } from "@/lib/supabase/server";
import { STATI_PRATICA } from "@/lib/valutazione/costanti";

/* ------------------------------------------------------------------ */
/* Accesso                                                             */
/* ------------------------------------------------------------------ */

export async function accedi(_prec: { errore: string | null }, fd: FormData): Promise<{ errore: string | null }> {
  const email = String(fd.get("email") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { errore: "Scrivi email e password." };
  const db = await supabaseUtente();
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) return { errore: "Email o password non corrette." };
  redirect("/admin");
}

export async function esci() {
  const db = await supabaseUtente();
  await db.auth.signOut();
  redirect("/admin/login");
}

/** Ogni azione admin passa da qui: utente collegato e presente in admin_utenti. */
async function dbAdmin() {
  const db = await supabaseUtente();
  const { data } = await db.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) throw new Error("Sessione scaduta: accedi di nuovo.");
  const { data: riga } = await db.from("admin_utenti").select("user_id").eq("user_id", userId).maybeSingle();
  if (!riga) throw new Error("Questo account non può modificare le auto.");
  return db;
}

function aggiornaSito() {
  updateTag(TAG_AUTO);
}

const idSchema = z.uuid();

/* ------------------------------------------------------------------ */
/* Auto                                                                */
/* ------------------------------------------------------------------ */

export async function creaBozza() {
  const db = await dbAdmin();
  const { data, error } = await db
    .from("auto")
    .insert({ slug: `bozza-${crypto.randomUUID().slice(0, 8)}`, stato: "bozza" })
    .select("id")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Creazione non riuscita");
  redirect(`/admin/auto/${data.id}`);
}

const salvataggioSchema = autoModificaSchema.omit({ stato: true });
export type DatiSalvataggio = z.output<typeof salvataggioSchema>;

export type EsitoAzione = { ok: true; alle: string } | { ok: false; errore: string };

/** Salvataggio automatico dal form (non cambia lo stato: per quello c'è Pubblica). */
export async function salvaAuto(id: string, dati: DatiSalvataggio): Promise<EsitoAzione> {
  try {
    const db = await dbAdmin();
    // Righe appena aggiunte e non ancora scritte: non si salvano, ma non bloccano il resto.
    const pulito = {
      ...dati,
      altri_interventi: (dati.altri_interventi ?? []).filter((v) => v.descrizione?.trim()),
      danni: (dati.danni ?? []).filter((d) => d.descrizione?.trim()),
      carfax_url: dati.carfax_url?.trim() || null,
    };
    const parsed = salvataggioSchema.safeParse(pulito);
    if (!parsed.success) {
      return { ok: false, errore: `Controlla i campi: ${parsed.error.issues.map((i) => i.path.join(".")).join(", ")}` };
    }
    const { error } = await db.from("auto").update(parsed.data).eq("id", idSchema.parse(id));
    if (error) return { ok: false, errore: error.message };
    aggiornaSito();
    return { ok: true, alle: new Date().toISOString() };
  } catch (e) {
    return { ok: false, errore: e instanceof Error ? e.message : "Salvataggio non riuscito" };
  }
}

/** Pubblica (o cambia stato). Alla prima pubblicazione crea lo slug definitivo: dopo non cambia più, i link restano validi. */
export async function cambiaStato(id: string, stato: (typeof STATI)[number]): Promise<EsitoAzione & { problemi?: string[] }> {
  try {
    const db = await dbAdmin();
    const { data: a, error } = await db
      .from("auto")
      .select("id, slug, marca, modello, versione, immatricolazione_anno, prezzo, carfax_disponibile, carfax_url, copertina_foto_id, pubblicata_il, foto!foto_auto_id_fkey(id)")
      .eq("id", idSchema.parse(id))
      .single();
    if (error || !a) return { ok: false, errore: error?.message ?? "Auto non trovata" };

    const aggiornamento: Record<string, unknown> = { stato };
    if (stato !== "bozza") {
      const numeroFoto = (a.foto as { id: string }[]).length;
      const problemi = problemiPerPubblicare(a, numeroFoto, numeroFoto > 0, FOTO_MINIME_PER_PUBBLICARE);
      if (problemi.length) return { ok: false, errore: "Mancano alcune cose per pubblicare", problemi };
      if (!a.copertina_foto_id) aggiornamento.copertina_foto_id = (a.foto as { id: string }[])[0]?.id ?? null;
      if (!a.pubblicata_il || a.slug.startsWith("bozza-")) {
        const { data: slugs } = await db.from("auto").select("slug").neq("id", a.id);
        aggiornamento.slug = creaSlug(a, (slugs ?? []).map((s) => s.slug as string));
      }
    }
    const { error: e2 } = await db.from("auto").update(aggiornamento).eq("id", a.id);
    if (e2) return { ok: false, errore: e2.message };
    aggiornaSito();
    return { ok: true, alle: new Date().toISOString() };
  } catch (e) {
    return { ok: false, errore: e instanceof Error ? e.message : "Operazione non riuscita" };
  }
}

export async function eliminaAuto(id: string) {
  const db = await dbAdmin();
  const autoId = idSchema.parse(id);
  const { data: foto } = await db.from("foto").select("percorso").eq("auto_id", autoId);
  if (foto?.length) await db.storage.from("foto-auto").remove(foto.map((f) => f.percorso as string));
  const { error } = await db.from("auto").delete().eq("id", autoId);
  if (error) throw new Error(error.message);
  aggiornaSito();
  redirect("/admin");
}

/* ------------------------------------------------------------------ */
/* Foto                                                                */
/* ------------------------------------------------------------------ */

const nuovaFotoSchema = z.object({
  percorso: z.string().regex(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|jpg)$/),
  larghezza: z.number().int().positive().max(8000),
  altezza: z.number().int().positive().max(8000),
});

/** Le inquadrature dello standard seguono la posizione: 1ª foto = 3/4 anteriore destro, ecc. */
function inquadraturaPer(posizione: number) {
  return STANDARD_FOTO[posizione]?.chiave ?? null;
}

export async function registraFoto(autoId: string, foto: z.input<typeof nuovaFotoSchema>) {
  const db = await dbAdmin();
  const id = idSchema.parse(autoId);
  const f = nuovaFotoSchema.parse(foto);
  if (!f.percorso.startsWith(`${id}/`)) throw new Error("Percorso non valido");
  const { count } = await db.from("foto").select("id", { count: "exact", head: true }).eq("auto_id", id);
  const ordine = count ?? 0;
  const { data, error } = await db
    .from("foto")
    .insert({ auto_id: id, ...f, ordine, inquadratura: inquadraturaPer(ordine) })
    .select("id, percorso, larghezza, altezza, ordine, inquadratura, didascalia")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Foto non registrata");
  if (ordine === 0) await db.from("auto").update({ copertina_foto_id: data.id }).eq("id", id);
  aggiornaSito();
  return data;
}

export async function riordinaFoto(autoId: string, ids: string[]): Promise<EsitoAzione> {
  try {
    const db = await dbAdmin();
    const id = idSchema.parse(autoId);
    const lista = z.array(idSchema).max(60).parse(ids);
    // Poche foto per auto: aggiornamenti singoli, ognuno limitato all'auto giusta.
    for (const [i, fotoId] of lista.entries()) {
      const { error } = await db
        .from("foto")
        .update({ ordine: i, inquadratura: inquadraturaPer(i) })
        .eq("id", fotoId)
        .eq("auto_id", id);
      if (error) return { ok: false, errore: error.message };
    }
    aggiornaSito();
    return { ok: true, alle: new Date().toISOString() };
  } catch (e) {
    return { ok: false, errore: e instanceof Error ? e.message : "Ordine non salvato" };
  }
}

export async function impostaCopertina(autoId: string, fotoId: string): Promise<EsitoAzione> {
  try {
    const db = await dbAdmin();
    const { error } = await db
      .from("auto")
      .update({ copertina_foto_id: idSchema.parse(fotoId) })
      .eq("id", idSchema.parse(autoId));
    if (error) return { ok: false, errore: error.message };
    aggiornaSito();
    return { ok: true, alle: new Date().toISOString() };
  } catch (e) {
    return { ok: false, errore: e instanceof Error ? e.message : "Copertina non salvata" };
  }
}

export async function eliminaFoto(autoId: string, fotoId: string): Promise<EsitoAzione> {
  try {
    const db = await dbAdmin();
    const id = idSchema.parse(autoId);
    const { data: f } = await db
      .from("foto")
      .select("percorso")
      .eq("id", idSchema.parse(fotoId))
      .eq("auto_id", id)
      .single();
    if (!f) return { ok: false, errore: "Foto non trovata" };
    await db.storage.from("foto-auto").remove([f.percorso as string]);
    const { error } = await db.from("foto").delete().eq("id", fotoId).eq("auto_id", id);
    if (error) return { ok: false, errore: error.message };
    // Ricompatta l'ordine e le inquadrature.
    const { data: rimaste } = await db.from("foto").select("id").eq("auto_id", id).order("ordine");
    for (const [i, r] of (rimaste ?? []).entries()) {
      await db.from("foto").update({ ordine: i, inquadratura: inquadraturaPer(i) }).eq("id", r.id);
    }
    aggiornaSito();
    return { ok: true, alle: new Date().toISOString() };
  } catch (e) {
    return { ok: false, errore: e instanceof Error ? e.message : "Foto non eliminata" };
  }
}

/* ------------------------------------------------------------------ */
/* Valutazioni                                                         */
/* ------------------------------------------------------------------ */

const praticaSchema = z.object({
  stato_pratica: z.enum(STATI_PRATICA),
  note_interne: z
    .string()
    .trim()
    .max(4000)
    .transform((v) => (v ? v : null)),
});

/** Alessio segna a che punto è con il cliente (richiamato, offerta fatta, acquistata…). */
export async function aggiornaPratica(id: string, dati: z.input<typeof praticaSchema>): Promise<EsitoAzione> {
  const db = await dbAdmin();
  const parsed = praticaSchema.safeParse(dati);
  if (!idSchema.safeParse(id).success || !parsed.success) return { ok: false, errore: "Dati non validi" };
  const { error } = await db.from("valutazione").update(parsed.data).eq("id", id);
  if (error) return { ok: false, errore: error.message };
  return { ok: true, alle: new Date().toISOString() };
}
