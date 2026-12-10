/**
 * Crea l'utente amministratore (Alessio) e lo abilita all'area admin.
 *
 *   npm run crea-admin -- email@esempio.it "una-password-lunga"
 *
 * Se l'utente esiste già, lo abilita soltanto. Usa SUPABASE_SECRET_KEY da .env.local.
 */
import { createClient } from "@supabase/supabase-js";

process.loadEnvFile?.(".env.local");

const [email, password] = process.argv.slice(2);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chiave = process.env.SUPABASE_SECRET_KEY;
if (!url || !chiave || !email) {
  console.error('Uso: npm run crea-admin -- email "password" (servono NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY)');
  process.exit(1);
}

const db = createClient(url, chiave, { auth: { persistSession: false } });

let userId: string | undefined;
if (password) {
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error && !/already/i.test(error.message)) {
    console.error(`Utente non creato: ${error.message}`);
    process.exit(1);
  }
  userId = data.user?.id;
}
if (!userId) {
  const { data } = await db.auth.admin.listUsers({ perPage: 1000 });
  userId = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())?.id;
}
if (!userId) {
  console.error("Utente non trovato: passa anche la password per crearlo.");
  process.exit(1);
}

const { error } = await db.from("admin_utenti").upsert({ user_id: userId });
if (error) {
  console.error(`Abilitazione non riuscita: ${error.message}`);
  process.exit(1);
}
console.log(`${email} è amministratore del sito.`);
