import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

function env(nome: string): string {
  const v = process.env[nome];
  if (!v) throw new Error(`Variabile d'ambiente mancante: ${nome}`);
  return v;
}

/** Client con la sessione dell'utente (area admin). Legge i cookie: va usato dentro <Suspense>. */
export async function supabaseUtente() {
  const cookieStore = await cookies();
  return createServerClient(
    env("NEXT_PUBLIC_SUPABASE_URL"),
    env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(daImpostare) {
          try {
            daImpostare.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Chiamato da un Server Component: il proxy rinnova già la sessione.
          }
        },
      },
    },
  );
}

/** Client pubblico senza cookie: legge solo ciò che le policy RLS mostrano a tutti. Cacheabile. */
export function supabasePubblico() {
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Client con chiave segreta: solo server, solo per salvare i lead e riprovare gli invii. */
export function supabaseServizio() {
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function urlPubblicoFoto(percorso: string): string {
  return `${env("NEXT_PUBLIC_SUPABASE_URL")}/storage/v1/object/public/foto-auto/${percorso}`;
}
