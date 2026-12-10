import { connection, NextResponse, type NextRequest } from "next/server";
import { riprovaInvii } from "@/lib/lead/servizio";

/**
 * Riprova l'invio all'app TAC dei lead rimasti indietro. Chiamato dal cron di Vercel (vercel.json)
 * con l'intestazione Authorization: Bearer CRON_SECRET.
 */
export async function GET(request: NextRequest) {
  await connection();
  const segreto = process.env.CRON_SECRET;
  if (!segreto || request.headers.get("authorization") !== `Bearer ${segreto}`) {
    return NextResponse.json({ errore: "non autorizzato" }, { status: 401 });
  }
  const esito = await riprovaInvii();
  return NextResponse.json(esito);
}
