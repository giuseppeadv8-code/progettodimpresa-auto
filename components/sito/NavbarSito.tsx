"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { Component as NavbarFluttuante, type NavItem } from "@/components/ui/floating-glassmorphic-navbar-with-morphing-pill-indicator";
import simbolo from "@/public/brand/simbolo-p.png";
import { IconaWhatsapp } from "./IconaWhatsapp";

const VOCI: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Auto", href: "/auto" },
  { label: "Valuta la tua auto", href: "/valuta-la-tua-auto" },
  { label: "Contatti", href: "/contatti" },
];

/** Voce attiva dal percorso: /auto/qualcosa resta su "Auto". */
function voceAttiva(pathname: string): string {
  if (pathname === "/") return "/";
  return VOCI.find((v) => v.href !== "/" && pathname.startsWith(v.href))?.href ?? "";
}

/** Navbar del sito: marchio, Home/Auto/Valuta/Contatti e pulsante WhatsApp (o Contatti se il numero manca). */
export function NavbarSito({
  marchio,
  sottotitolo,
  whatsappHref,
}: {
  marchio: string;
  sottotitolo: string;
  whatsappHref: string | null;
}) {
  const pathname = usePathname();
  return (
    <NavbarFluttuante
      position="sticky"
      className="mt-3 sm:mt-4"
      brandName={marchio}
      brandTagline={sottotitolo}
      brandIcon={<Image src={simbolo} alt="" priority className="h-8 w-auto" sizes="32px" />}
      navItems={VOCI}
      activeHref={voceAttiva(pathname)}
      ctaLabel={whatsappHref ? "WhatsApp" : "Scrivici"}
      ctaIcon={whatsappHref ? <IconaWhatsapp className="size-4" /> : undefined}
      ctaHref={whatsappHref ?? "/contatti"}
      ctaVariant="secondario"
    />
  );
}
