import type { Auto, Foto } from "./types";
import { STANDARD_FOTO } from "./types";
import { altroInterventoSchema, dannoSchema, leggiLista, leggiManutenzioni } from "./schema";

/** Riga della tabella `auto` con le foto unite (select "*, foto(*)"). */
export interface RigaAuto {
  [chiave: string]: unknown;
  id: string;
  foto?: RigaFoto[] | null;
}

export interface RigaFoto {
  id: string;
  percorso: string;
  larghezza: number;
  altezza: number;
  ordine: number;
  inquadratura: string | null;
  didascalia: string | null;
}

const chiaviFoto = new Set<string>(STANDARD_FOTO.map((s) => s.chiave));

export function rigaInAuto(r: RigaAuto, urlFoto: (percorso: string) => string): Auto {
  const foto: Foto[] = (r.foto ?? []).map((f) => ({
    id: f.id,
    url: urlFoto(f.percorso),
    larghezza: f.larghezza,
    altezza: f.altezza,
    ordine: f.ordine,
    inquadratura: f.inquadratura && chiaviFoto.has(f.inquadratura) ? (f.inquadratura as Foto["inquadratura"]) : null,
    didascalia: f.didascalia,
  }));
  const { foto: _ignora, ...resto } = r;
  void _ignora;
  return {
    ...(resto as unknown as Auto),
    manutenzioni: leggiManutenzioni(r.manutenzioni),
    altri_interventi: leggiLista(altroInterventoSchema, r.altri_interventi),
    danni: leggiLista(dannoSchema, r.danni),
    foto,
  };
}
