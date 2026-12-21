import { formatKm, formatPrezzo } from "@/lib/format";
import { nomeAuto } from "@/lib/auto/logica";
import type { Auto } from "@/lib/auto/types";

/** Messaggio già scritto: nome dell'auto + link (CLAUDE.md, sezione Contatti). */
export function messaggioWhatsappAuto(
  a: Pick<Auto, "marca" | "modello" | "versione" | "prezzo" | "km">,
  link: string,
): string {
  const dati = [a.km != null ? formatKm(a.km) : null, a.prezzo != null ? formatPrezzo(a.prezzo) : null]
    .filter(Boolean)
    .join(", ");
  return `Ciao Alessio, ti scrivo per la ${nomeAuto(a)}${dati ? ` (${dati})` : ""}. È ancora disponibile?\n${link}`;
}

export function messaggioWhatsappGenerico(link: string): string {
  return `Ciao Alessio, ti scrivo dal sito. Sto cercando un'auto.\n${link}`;
}

/** Dalla pagina "Valuta la tua auto": chi scrive vuole vendere o permutare, non comprare. */
export function messaggioWhatsappVendita(link: string): string {
  return `Ciao Alessio, ti scrivo dal sito: vorrei vendere o dare in permuta la mia auto.\n${link}`;
}

export function linkWhatsapp(numero: string, messaggio: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(messaggio)}`;
}

/** Dopo la richiesta di valutazione: il cliente scrive ad Alessio citando la sua auto. */
export function messaggioWhatsappValutazione(nomeAuto: string): string {
  return `Ciao Alessio, ho appena chiesto dal sito la valutazione della mia ${nomeAuto}.`;
}
