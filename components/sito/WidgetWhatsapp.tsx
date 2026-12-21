"use client";

import { usePathname } from "next/navigation";
import { linkWhatsapp, messaggioWhatsappGenerico, messaggioWhatsappVendita } from "@/lib/whatsapp";
import { IconaWhatsapp } from "./IconaWhatsapp";

/**
 * Pulsante WhatsApp fisso in basso a destra (Giuseppe 21/12/2026: WhatsApp esce dalla navbar e diventa un widget).
 * Grafite con contorno, non verde pieno: il giallo resta all'azione principale della pagina.
 * Il messaggio già scritto porta il link della pagina in cui si trova chi scrive.
 * Sulla scheda auto da telefono non compare: lì c'è già la barra fissa con il suo pulsante WhatsApp.
 */
export function WidgetWhatsapp({ numero, base }: { numero: string; base: string }) {
  const pathname = usePathname();
  const suSchedaAuto = /^\/auto\/[^/]+/.test(pathname);
  const link = `${base}${pathname}`;
  const href = linkWhatsapp(
    numero,
    pathname.startsWith("/valuta-la-tua-auto") ? messaggioWhatsappVendita(link) : messaggioWhatsappGenerico(link),
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      aria-label="Scrivi ad Alessio su WhatsApp"
      className={`fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 items-center gap-2 rounded-lg border border-border-strong bg-card px-4 py-3.5 text-sm font-bold text-text outline-none transition-[background-color,border-color] duration-200 hover:border-muted hover:bg-border focus-visible:ring-2 focus-visible:ring-accent-testo focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:right-6 sm:bottom-6 ${
        suSchedaAuto ? "hidden lg:inline-flex" : "inline-flex"
      }`}
    >
      <IconaWhatsapp className="size-6 sm:size-5" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
