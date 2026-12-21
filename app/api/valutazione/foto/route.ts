import { NextResponse, type NextRequest } from "next/server";
import { eliminaFoto, salvaFoto, tipoDaiByte } from "@/lib/valutazione/archivio-foto";
import { nuovaBozza, verificaBozza } from "@/lib/valutazione/bozza";
import { PESO_MASSIMO_FOTO, eCasellaValida } from "@/lib/valutazione/costanti";

/**
 * Foto dell'auto da valutare, una alla volta (già ridotte nel browser a 1600 px).
 * La prima chiamata senza bozza ne crea una firmata; le successive devono presentarla.
 * Una casella = un file: ricaricare sostituisce, quindi al massimo 10 foto per bozza.
 */

function errore(messaggio: string, status = 400) {
  return NextResponse.json({ errore: messaggio }, { status });
}

export async function POST(request: NextRequest) {
  let fd: FormData;
  try {
    fd = await request.formData();
  } catch {
    return errore("Richiesta non valida");
  }

  const casella = String(fd.get("casella") ?? "");
  if (!eCasellaValida(casella)) return errore("Casella non valida");

  const file = fd.get("foto");
  if (!(file instanceof File)) return errore("Foto mancante");
  if (file.size === 0 || file.size > PESO_MASSIMO_FOTO) return errore("La foto pesa troppo: riprova");

  const dati = new Uint8Array(await file.arrayBuffer());
  const tipo = tipoDaiByte(dati);
  if (!tipo) return errore("Formato non supportato: usa una foto JPEG o WebP");

  let bozza = String(fd.get("bozza") ?? "") || null;
  let token = String(fd.get("token") ?? "") || null;
  if (bozza || token) {
    if (!verificaBozza(bozza, token)) return errore("Sessione scaduta: ricarica la pagina", 401);
  } else {
    ({ bozza, token } = nuovaBozza());
  }

  try {
    const percorso = await salvaFoto(bozza as string, casella, dati, tipo);
    return NextResponse.json({ bozza, token, casella, percorso });
  } catch (e) {
    console.error("[valutazione] caricamento foto non riuscito", e);
    return errore("Caricamento non riuscito: riprova", 500);
  }
}

export async function DELETE(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const bozza = p.get("bozza");
  const casella = p.get("casella") ?? "";
  if (!verificaBozza(bozza, p.get("token"))) return errore("Sessione scaduta", 401);
  if (!eCasellaValida(casella)) return errore("Casella non valida");
  await eliminaFoto(bozza as string, casella);
  return NextResponse.json({ ok: true });
}
