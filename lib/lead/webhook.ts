/**
 * Invio di un lead all'app TAC. Il formato dei campi è provvisorio (domanda aperta 11):
 * quando arriva la specifica, si cambia solo `corpoWebhook`.
 */

export interface LeadSalvato {
  id: number;
  creato_il: string;
  tipo: string;
  nome: string;
  telefono: string;
  email: string | null;
  messaggio: string | null;
  auto_id: string | null;
  auto_nome: string | null;
  pagina: string | null;
  pagina_ingresso: string | null;
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  fbclid: string | null;
  gclid: string | null;
  tentativi: number;
}

export function corpoWebhook(l: LeadSalvato, urlAuto: string | null, valutazione: object | null = null) {
  return {
    fonte: "sito-progettodimpresa",
    lead_id: l.id,
    creato_il: l.creato_il,
    tipo: l.tipo,
    contatto: { nome: l.nome, telefono: l.telefono, email: l.email },
    messaggio: l.messaggio,
    auto: l.auto_id ? { id: l.auto_id, nome: l.auto_nome, url: urlAuto } : null,
    provenienza: {
      pagina: l.pagina,
      pagina_ingresso: l.pagina_ingresso,
      referrer: l.referrer,
      utm_source: l.utm_source,
      utm_medium: l.utm_medium,
      utm_campaign: l.utm_campaign,
      utm_term: l.utm_term,
      utm_content: l.utm_content,
      fbclid: l.fbclid,
      gclid: l.gclid,
    },
    // Solo per le richieste di valutazione: auto del cliente e stima (lib/valutazione/riepilogo.ts)
    ...(valutazione ? { valutazione } : {}),
  };
}

/** Attesa prima del prossimo tentativo: 1, 5, 15, 60 minuti, poi ogni 6 ore. */
export function attesaProssimoTentativo(tentativi: number): number {
  const minuti = [1, 5, 15, 60][tentativi - 1] ?? 360;
  return minuti * 60_000;
}

export const TENTATIVI_MASSIMI = 12;

export async function inviaWebhook(
  destinazione: { url: string; segreto: string | null },
  corpo: unknown,
  fetchFn: typeof fetch = fetch,
): Promise<{ ok: true } | { ok: false; errore: string }> {
  try {
    const res = await fetchFn(destinazione.url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(destinazione.segreto ? { authorization: `Bearer ${destinazione.segreto}` } : {}),
      },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { ok: false, errore: `HTTP ${res.status}` };
    return { ok: true };
  } catch (e) {
    return { ok: false, errore: e instanceof Error ? e.message : String(e) };
  }
}
