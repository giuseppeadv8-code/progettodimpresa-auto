import { AZIENDA } from "@/lib/azienda";
import { numeroWhatsapp, urlAssoluto } from "@/lib/config";
import { linkWhatsapp, messaggioWhatsappGenerico } from "@/lib/whatsapp";
import { NavbarSito } from "./NavbarSito";

/** Header del sito pubblico: la navbar fluttuante (components/ui) con i dati letti dall'ambiente. */
export function Header() {
  const wa = numeroWhatsapp();
  return (
    <NavbarSito
      marchio={AZIENDA.marchio}
      sottotitolo={AZIENDA.sottotitolo}
      whatsappHref={wa ? linkWhatsapp(wa, messaggioWhatsappGenerico(urlAssoluto("/"))) : null}
    />
  );
}
