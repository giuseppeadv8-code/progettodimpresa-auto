/**
 * Provenienza della visita: pagina d'ingresso, referrer, utm_*, fbclid, gclid.
 * Si conserva per tutta la visita (sessionStorage); un nuovo link con UTM la sostituisce.
 * Funzioni pure + piccoli adattatori per il browser.
 */

export const CAMPI_TRACCIAMENTO = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "gclid",
] as const;

export type CampoTracciamento = (typeof CAMPI_TRACCIAMENTO)[number];

export type Provenienza = Partial<Record<CampoTracciamento, string>> & {
  pagina_ingresso?: string;
  referrer?: string;
};

const CHIAVE = "pdi_provenienza";

export function estraiTracciamento(search: string): Partial<Record<CampoTracciamento, string>> {
  const p = new URLSearchParams(search);
  const out: Partial<Record<CampoTracciamento, string>> = {};
  for (const c of CAMPI_TRACCIAMENTO) {
    const v = p.get(c)?.trim();
    if (v) out[c] = v.slice(0, 300);
  }
  return out;
}

/** Decide la provenienza da tenere: la prima della visita, a meno che arrivi un nuovo link tracciato. */
export function aggiornaProvenienza(
  salvata: Provenienza | null,
  posizione: { pathname: string; search: string },
  referrer: string,
  hostCorrente: string,
): Provenienza {
  const nuovi = estraiTracciamento(posizione.search);
  const haNuovi = Object.keys(nuovi).length > 0;
  if (salvata && !haNuovi) return salvata;

  let ref: string | undefined;
  try {
    if (referrer && new URL(referrer).host !== hostCorrente) ref = referrer.slice(0, 500);
  } catch {
    ref = undefined;
  }
  return {
    ...nuovi,
    pagina_ingresso: `${posizione.pathname}${posizione.search}`.slice(0, 500),
    ...(ref ? { referrer: ref } : salvata?.referrer ? { referrer: salvata.referrer } : {}),
  };
}

export function leggiProvenienzaSalvata(): Provenienza | null {
  try {
    const raw = window.sessionStorage.getItem(CHIAVE);
    return raw ? (JSON.parse(raw) as Provenienza) : null;
  } catch {
    return null;
  }
}

export function salvaProvenienza(p: Provenienza): void {
  try {
    window.sessionStorage.setItem(CHIAVE, JSON.stringify(p));
  } catch {
    // sessionStorage non disponibile (navigazione privata su alcuni browser): si perde solo l'UTM.
  }
}
