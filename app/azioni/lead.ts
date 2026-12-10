"use server";

import { autoPubbliche } from "@/lib/auto/repository";
import { nomeAuto } from "@/lib/auto/logica";
import { erroriPerCampo, formDataInLead, leadSchema } from "@/lib/lead/schema";
import { after } from "next/server";
import { riprovaInvii, salvaLead } from "@/lib/lead/servizio";
import { creaToken } from "@/lib/scheda/token";
import type { StatoForm } from "@/lib/lead/stato-form";


export async function inviaRichiesta(_prec: StatoForm, fd: FormData): Promise<StatoForm> {
  // Campo trappola per i bot: invisibile alle persone.
  if (String(fd.get("sito_web") ?? "").trim() !== "") {
    return { stato: "inviato", errori: {}, messaggio: "Richiesta inviata.", scarica: null };
  }

  const parsed = leadSchema.safeParse(formDataInLead(fd));
  if (!parsed.success) {
    return {
      stato: "errore",
      errori: erroriPerCampo(parsed.error),
      messaggio: "Controlla i campi segnati in rosso.",
      scarica: null,
    };
  }

  const lead = parsed.data;
  let autoNome: string | null = null;
  let autoSlug: string | null = null;
  if (lead.auto_id) {
    const a = (await autoPubbliche()).find((x) => x.id === lead.auto_id);
    if (a) {
      autoNome = nomeAuto(a);
      autoSlug = a.slug;
    } else {
      lead.auto_id = null;
    }
  }

  const esito = await salvaLead(lead, autoNome, autoSlug);
  // Dopo la risposta: riprova anche i lead rimasti indietro (il cron di Vercel gira solo una volta al giorno).
  after(async () => {
    try {
      await riprovaInvii();
    } catch (e) {
      console.error("[lead] nuovo tentativo non riuscito", e);
    }
  });
  if (!esito.ok) {
    return {
      stato: "errore",
      errori: {},
      messaggio:
        "Non siamo riusciti a registrare la richiesta. Scrivi ad Alessio su WhatsApp o chiamalo: i contatti sono qui sotto.",
      scarica: null,
    };
  }

  const scarica =
    lead.tipo === "scheda_tecnica" && autoSlug
      ? `/auto/${autoSlug}/scheda-tecnica?t=${encodeURIComponent(creaToken(autoSlug))}`
      : null;

  return {
    stato: "inviato",
    errori: {},
    messaggio:
      lead.tipo === "scheda_tecnica"
        ? "Grazie. La scheda tecnica è pronta da scaricare."
        : "Richiesta inviata. Alessio ti richiama al numero che hai lasciato.",
    scarica,
  };
}
