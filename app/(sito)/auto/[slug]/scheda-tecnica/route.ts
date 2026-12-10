import { NextResponse, type NextRequest } from "next/server";
import { autoPerSlug } from "@/lib/auto/repository";
import { modalitaSchedaPdf } from "@/lib/config";
import { creaPdfScheda } from "@/lib/scheda/pdf";
import { verificaToken } from "@/lib/scheda/token";

/**
 * Scheda tecnica PDF. In modalità "con_dati" serve il token rilasciato dopo il form
 * (app/azioni/lead.ts); senza token si torna alla scheda.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/auto/[slug]/scheda-tecnica">) {
  const { slug } = await ctx.params;
  const token = request.nextUrl.searchParams.get("t");

  const auto = await autoPerSlug(slug);
  if (!auto) return NextResponse.json({ errore: "Auto non trovata" }, { status: 404 });

  if (modalitaSchedaPdf() === "con_dati" && !verificaToken(slug, token)) {
    return NextResponse.redirect(new URL(`/auto/${slug}#richiesta`, request.url), 303);
  }

  const pdf = await creaPdfScheda(auto);
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="scheda-tecnica-${slug}.pdf"`,
      "cache-control": "private, no-store",
    },
  });
}
