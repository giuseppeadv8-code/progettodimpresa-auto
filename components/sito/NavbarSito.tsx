"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { Component as NavbarFluttuante, type NavItem } from "@/components/ui/floating-glassmorphic-navbar-with-morphing-pill-indicator";
import simbolo from "@/public/brand/simbolo-p.png";

const VOCI: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Auto", href: "/auto" },
  { label: "Contatti", href: "/contatti" },
];

/** Voce attiva dal percorso: /auto/qualcosa resta su "Auto". */
function voceAttiva(pathname: string): string {
  if (pathname === "/") return "/";
  return VOCI.find((v) => v.href !== "/" && pathname.startsWith(v.href))?.href ?? "";
}

const VALUTA = "/valuta-la-tua-auto";

/**
 * Navbar del sito: marchio, Home/Auto/Contatti e il pulsante evidenziato "Valuta la tua auto"
 * (Giuseppe 21/12/2026: prende il posto di WhatsApp, che diventa il widget in basso a destra).
 * Torna secondario dove il giallo è già dell'azione principale della pagina (un solo giallo per schermata):
 * sulla valutazione è del form, sulla scheda auto è di "Chiedi informazioni".
 */
export function NavbarSito({ marchio, sottotitolo }: { marchio: string; sottotitolo: string }) {
  const pathname = usePathname();
  const secondario = pathname.startsWith(VALUTA) || /^\/auto\/[^/]+/.test(pathname);
  return (
    <NavbarFluttuante
      position="sticky"
      className="mt-3 sm:mt-4"
      brandName={marchio}
      brandTagline={sottotitolo}
      brandIcon={<Image src={simbolo} alt="" priority className="h-8 w-auto" sizes="32px" />}
      navItems={VOCI}
      activeHref={voceAttiva(pathname)}
      ctaLabel="Valuta la tua auto"
      ctaLabelBreve="Valuta auto"
      ctaAvvio
      ctaHref={VALUTA}
      ctaVariant={secondario ? "secondario" : "primario"}
    />
  );
}
