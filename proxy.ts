import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Area admin: rinnova la sessione Supabase e manda al login chi non è collegato.
 * È solo un controllo ottimistico: i dati sono protetti dalle policy RLS e dai controlli nelle azioni.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chiave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !chiave) return NextResponse.next(); // le pagine admin mostrano "Supabase non configurato"

  let risposta = NextResponse.next({ request });
  const supabase = createServerClient(url, chiave, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(daImpostare, intestazioni) {
        daImpostare.forEach(({ name, value }) => request.cookies.set(name, value));
        risposta = NextResponse.next({ request });
        daImpostare.forEach(({ name, value, options }) => risposta.cookies.set(name, value, options));
        Object.entries(intestazioni ?? {}).forEach(([k, v]) => risposta.headers.set(k, v));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const collegato = Boolean(data?.claims?.sub);
  const login = request.nextUrl.pathname === "/admin/login";

  if (!collegato && !login) {
    const dest = request.nextUrl.clone();
    dest.pathname = "/admin/login";
    dest.search = "";
    return NextResponse.redirect(dest);
  }
  if (collegato && login) {
    const dest = request.nextUrl.clone();
    dest.pathname = "/admin";
    dest.search = "";
    return NextResponse.redirect(dest);
  }
  return risposta;
}

export const config = {
  matcher: ["/admin/:path*"],
};
