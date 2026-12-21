/**
 * Testi e dati della valutazione per il lead e per l'app TAC. Funzioni pure.
 */
import { ETICHETTE } from "@/lib/auto/types";
import { formatImmatricolazione, formatKm, formatPrezzo } from "@/lib/format";
import { ETICHETTE_VALUTAZIONE, type CondizioniValutazione, type Intento } from "./costanti";

export interface AutoDaValutare {
  marca: string;
  modello: string;
  versione: string | null;
  immatricolazione_mese: number | null;
  immatricolazione_anno: number;
  km: number;
  alimentazione: keyof typeof ETICHETTE.alimentazione;
  cambio: keyof typeof ETICHETTE.cambio;
  condizioni: CondizioniValutazione;
}

export function nomeAutoDaValutare(a: Pick<AutoDaValutare, "marca" | "modello" | "versione">): string {
  return [a.marca, a.modello, a.versione].filter(Boolean).join(" ");
}

/** Va nel campo messaggio del lead: chi lo legge nell'app TAC capisce subito di che auto si parla. */
export function riassuntoAuto(a: AutoDaValutare, intento: Intento, autoInteresse: string | null): string {
  const righe = [
    `Valutazione: ${ETICHETTE_VALUTAZIONE.intento[intento].toLowerCase()}${autoInteresse ? ` (interessato a ${autoInteresse})` : ""}.`,
    `${nomeAutoDaValutare(a)}, ${formatImmatricolazione(a.immatricolazione_mese, a.immatricolazione_anno)}, ${formatKm(a.km)}, ${ETICHETTE.alimentazione[a.alimentazione].toLowerCase()}, cambio ${ETICHETTE.cambio[a.cambio].toLowerCase()}.`,
    `Condizioni dichiarate: ${ETICHETTE_VALUTAZIONE.condizioni[a.condizioni].toLowerCase()}.`,
  ];
  return righe.join("\n");
}

/** Riga di valutazione come arriva dal database (solo i campi che servono fuori dall'admin). */
export interface ValutazionePerInvio {
  id: string;
  intento: Intento;
  marca: string;
  modello: string;
  versione: string | null;
  immatricolazione_anno: number;
  km: number;
  stima_stato: string;
  offerta_min: number | null;
  offerta_max: number | null;
  mercato_min: number | null;
  mercato_max: number | null;
  fiducia: string | null;
}

/** Blocco "valutazione" del webhook verso l'app TAC. Importi in centesimi e già formattati. */
export function bloccoWebhookValutazione(v: ValutazionePerInvio, urlAdmin: string) {
  return {
    id: v.id,
    intento: v.intento,
    auto: nomeAutoDaValutare(v),
    anno: v.immatricolazione_anno,
    km: v.km,
    stima_stato: v.stima_stato,
    stima_mostrata_al_cliente:
      v.offerta_min != null
        ? {
            min_centesimi: v.offerta_min,
            max_centesimi: v.offerta_max,
            testo:
              v.offerta_max != null && v.offerta_max !== v.offerta_min && v.fiducia !== "bassa"
                ? `${formatPrezzo(v.offerta_min)} - ${formatPrezzo(v.offerta_max)}`
                : `da ${formatPrezzo(v.offerta_min)}`,
          }
        : null,
    mercato_stimato:
      v.mercato_min != null ? { min_centesimi: v.mercato_min, max_centesimi: v.mercato_max } : null,
    fiducia: v.fiducia,
    url_admin: urlAdmin,
  };
}
