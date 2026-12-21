"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { autoPubbliche } from "@/lib/auto/repository";
import { nomeAuto } from "@/lib/auto/logica";
import { erroriPerCampo, formDataInLead } from "@/lib/lead/schema";
import { riprovaInvii } from "@/lib/lead/servizio";
import { verificaBozza } from "@/lib/valutazione/bozza";
import { etichettaCasella } from "@/lib/valutazione/costanti";
import { valutazioneSchema } from "@/lib/valutazione/schema";
import { registraValutazione } from "@/lib/valutazione/servizio";
import type { StatoValutazione } from "@/lib/valutazione/stato-form";

export async function inviaValutazione(_prec: StatoValutazione, fd: FormData): Promise<StatoValutazione> {
  // Campo trappola per i bot: invisibile alle persone.
  if (String(fd.get("sito_web") ?? "").trim() !== "") {
    return { stato: "inviato", errori: {}, messaggio: null, stima: null, motivi: [] };
  }

  const parsed = valutazioneSchema.safeParse(formDataInLead(fd));
  if (!parsed.success) {
    return {
      stato: "errore",
      errori: erroriPerCampo(parsed.error),
      messaggio: "Controlla i campi segnati in rosso.",
      stima: null,
      motivi: [],
    };
  }
  const dati = parsed.data;

  if (!verificaBozza(dati.bozza, dati.bozza_token)) {
    return {
      stato: "errore",
      errori: { foto: "La sessione è scaduta: ricarica la pagina e carica di nuovo le foto." },
      messaggio: "La sessione è scaduta.",
      stima: null,
      motivi: [],
    };
  }

  // Auto della vetrina per la permuta: solo se esiste davvero ed è in vendita.
  let autoInteresse: { id: string; nome: string; slug: string } | null = null;
  if (dati.intento === "permuta" && dati.auto_interesse_id) {
    const a = (await autoPubbliche()).find((x) => x.id === dati.auto_interesse_id && x.stato !== "venduta");
    if (a) autoInteresse = { id: a.id, nome: nomeAuto(a), slug: a.slug };
  }

  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;

  const esito = await registraValutazione(dati, autoInteresse, ip);
  after(async () => {
    try {
      await riprovaInvii();
    } catch (e) {
      console.error("[lead] nuovo tentativo non riuscito", e);
    }
  });

  if (!esito.ok) {
    if (esito.errore === "foto_mancanti") {
      const elenco = (esito.caselleMancanti ?? []).map(etichettaCasella).join(", ");
      return {
        stato: "errore",
        errori: { foto: `Mancano queste foto: ${elenco}.` },
        messaggio: "Mancano alcune foto obbligatorie.",
        stima: null,
        motivi: [],
      };
    }
    return {
      stato: "errore",
      errori: {},
      messaggio:
        "Non siamo riusciti a registrare la richiesta. Scrivi ad Alessio su WhatsApp o chiamalo: i contatti sono qui sotto.",
      stima: null,
      motivi: [],
    };
  }

  return { stato: "inviato", errori: {}, messaggio: null, stima: esito.stima, motivi: esito.motivi };
}
