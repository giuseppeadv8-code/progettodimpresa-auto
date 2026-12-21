import type { Metadata } from "next";
import { FormValutazione, type AutoPerPermuta } from "@/components/valutazione/FormValutazione";
import { AZIENDA } from "@/lib/azienda";
import { autoPubbliche } from "@/lib/auto/repository";
import { nomeAuto } from "@/lib/auto/logica";
import { numeroWhatsapp, telefono } from "@/lib/config";
import { CASELLE_FOTO } from "@/lib/valutazione/costanti";

export const metadata: Metadata = {
  title: "Valuta la tua auto: vendita o permuta",
  description: `Inserisci dati e foto della tua auto e ricevi subito una stima indicativa. Poi ${AZIENDA.ragioneSociale} la vede dal vivo ad ${AZIENDA.citta} e ti fa la proposta.`,
  alternates: { canonical: "/valuta-la-tua-auto" },
};

// La stima automatica guarda le foto: la server action può durare fino a un minuto.
export const maxDuration = 60;

export default async function PaginaValutazione() {
  const autoInVendita: AutoPerPermuta[] = (await autoPubbliche())
    .filter((a) => a.stato === "disponibile" || a.stato === "prenotata")
    .map((a) => ({ id: a.id, slug: a.slug, nome: nomeAuto(a) }));
  const obbligatorie = CASELLE_FOTO.filter((c) => c.obbligatoria).map((c) => c.etichetta.toLowerCase());

  return (
    <div className="contenitore pt-8 pb-16 sm:pt-12 sm:pb-24">
      <h1 className="text-[clamp(2rem,5vw,3rem)] leading-[1.05] font-bold tracking-[-0.03em]">Valuta la tua auto</h1>
      <p className="mt-3 max-w-[58ch] text-[1.0625rem] leading-relaxed text-muted">
        Vuoi venderla o darla in permuta? Inserisci i dati e quattro foto: vedi subito una stima indicativa, poi
        Alessio la guarda dal vivo ad {AZIENDA.citta} e ti fa la proposta.
      </p>

      <div className="mt-8 grid gap-10 sm:mt-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-8">
          <FormValutazione autoInVendita={autoInVendita} whatsapp={numeroWhatsapp()} telefono={telefono()} />
        </div>

        <aside className="lg:col-span-4" aria-label="Come funziona la valutazione">
          <h2 className="text-lg font-bold">Prima di iniziare</h2>
          <dl className="mt-3 divide-y divide-border border-y border-border text-[0.9375rem]">
            <div className="py-3.5">
              <dt className="font-medium">Il libretto a portata di mano</dt>
              <dd className="mt-0.5 leading-relaxed text-muted">Ti servono anno, versione e chilometri.</dd>
            </div>
            <div className="py-3.5">
              <dt className="font-medium">Quattro foto, l&apos;auto davanti a te</dt>
              <dd className="mt-0.5 leading-relaxed text-muted">{obbligatorie.join(", ")}. Le altre sono facoltative.</dd>
            </div>
            <div className="py-3.5">
              <dt className="font-medium">Nome e telefono</dt>
              <dd className="mt-0.5 leading-relaxed text-muted">La stima compare appena li lasci, e ti richiamiamo noi.</dd>
            </div>
          </dl>

          <h2 className="mt-10 text-lg font-bold">Come arriviamo alla cifra</h2>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
            Un sistema automatico confronta dati e foto con i prezzi dell&apos;usato in Italia e toglie un margine di
            prudenza: per questo la stima è più bassa di quello che leggi negli annunci. La proposta vera arriva dopo
            aver visto l&apos;auto dal vivo.
          </p>
        </aside>
      </div>
    </div>
  );
}
