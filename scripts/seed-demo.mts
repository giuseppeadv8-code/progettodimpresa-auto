/**
 * Carica le auto di prova (lib/auto/demo.ts) nel database Supabase.
 *
 *   npm run seed            → le inserisce come BOZZE (visibili solo in /admin)
 *   npm run seed -- --pubblica   → le pubblica (solo su un progetto di prova, mai in produzione!)
 *
 * Usa SUPABASE_SECRET_KEY da .env.local. Carica anche le foto di esempio di public/demo (da 1 a 5 per auto):
 * per pubblicare ne servono almeno 6, quindi le altre vanno aggiunte dall'admin.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { AUTO_DEMO } from "../lib/auto/demo";

process.loadEnvFile?.(".env.local");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chiave = process.env.SUPABASE_SECRET_KEY;
if (!url || !chiave) {
  console.error("Servono NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY in .env.local");
  process.exit(1);
}

const pubblica = process.argv.includes("--pubblica");
const db = createClient(url, chiave, { auth: { persistSession: false } });

for (const a of AUTO_DEMO) {
  const riga = {
    slug: `prova-${a.slug}`,
    stato: pubblica ? a.stato : "bozza",
    in_evidenza: a.in_evidenza,
    marca: a.marca,
    modello: a.modello,
    versione: a.versione,
    descrizione: a.descrizione ? `[AUTO DI PROVA] ${a.descrizione}` : "[AUTO DI PROVA]",
    prezzo: a.prezzo,
    condizioni: a.condizioni,
    classe: a.classe,
    cambio: a.cambio,
    carrozzeria: a.carrozzeria,
    immatricolazione_mese: a.immatricolazione_mese,
    immatricolazione_anno: a.immatricolazione_anno,
    potenza_kw: a.potenza_kw,
    potenza_cv: a.potenza_cv,
    trazione: a.trazione,
    km: a.km,
    alimentazione: a.alimentazione,
    posti: a.posti,
    colore: a.colore,
    porte: a.porte,
    cilindrata: a.cilindrata,
    proprietari: a.proprietari,
    neopatentati: a.neopatentati,
    manutenzioni: a.manutenzioni,
    altri_interventi: a.altri_interventi,
    danni_presenti: a.danni_presenti,
    danni: a.danni,
  };
  const { data: salvata, error } = await db.from("auto").upsert(riga, { onConflict: "slug" }).select("id").single();
  if (error || !salvata) {
    console.log(`ERRORE ${riga.slug}: ${error?.message ?? "auto non salvata"}`);
    continue;
  }
  const foto = await caricaFoto(salvata.id, a.foto);
  console.log(`ok     ${riga.slug}  ${foto}`);
}

/**
 * Carica nel bucket le foto di esempio dell'auto (public/demo) come farebbe l'admin:
 * percorso `<id auto>/<inquadratura>.webp`, ordine dello standard, la prima è la copertina.
 * Salta le auto che hanno già foto, così lo script si può rilanciare.
 */
async function caricaFoto(autoId: string, lista: (typeof AUTO_DEMO)[number]["foto"]): Promise<string> {
  const { count } = await db.from("foto").select("id", { count: "exact", head: true }).eq("auto_id", autoId);
  if (count) return `(${count} foto già presenti)`;
  const vere = lista.filter((f) => f.url);
  let copertina: string | null = null;
  for (const f of vere) {
    const percorso = `${autoId}/${f.inquadratura}.webp`;
    const file = await readFile(path.join("public", f.url!));
    const up = await db.storage
      .from("foto-auto")
      .upload(percorso, file, { contentType: "image/webp", cacheControl: "31536000", upsert: true });
    if (up.error) return `foto: ERRORE ${up.error.message}`;
    const { data, error } = await db
      .from("foto")
      .insert({ auto_id: autoId, percorso, larghezza: f.larghezza, altezza: f.altezza, ordine: f.ordine, inquadratura: f.inquadratura })
      .select("id")
      .single();
    if (error || !data) return `foto: ERRORE ${error?.message}`;
    copertina ??= data.id;
  }
  if (copertina) await db.from("auto").update({ copertina_foto_id: copertina }).eq("id", autoId);
  return `${vere.length} foto di esempio`;
}
console.log(pubblica ? "\nPubblicate (solo per prova)." : "\nInserite come bozze: le vedi in /admin.");
