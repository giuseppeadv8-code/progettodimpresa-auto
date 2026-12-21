import { AZIENDA } from "@/lib/azienda";
import { NavbarSito } from "./NavbarSito";

/** Header del sito pubblico: la navbar fluttuante (components/ui) con i dati dell'azienda. */
export function Header() {
  return <NavbarSito marchio={AZIENDA.marchio} sottotitolo={AZIENDA.sottotitolo} />;
}
