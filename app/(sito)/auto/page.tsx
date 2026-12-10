import type { Metadata } from "next";
import { Suspense } from "react";
import { Vetrina } from "@/components/auto/Vetrina";
import { AZIENDA } from "@/lib/azienda";
import { autoPubbliche } from "@/lib/auto/repository";

export const metadata: Metadata = {
  title: `Auto usate in vendita ad ${AZIENDA.citta}`,
  description: `Tutte le auto in vendita da ${AZIENDA.ragioneSociale} ad ${AZIENDA.citta} (TP), con manutenzioni documentate e danni dichiarati.`,
  alternates: { canonical: "/auto" },
};

export default async function PaginaVetrina() {
  const auto = await autoPubbliche();
  return (
    <div className="chiaro pb-16">
    <div className="contenitore pt-8 sm:pt-12">
      <h1 className="text-[clamp(2rem,5vw,3rem)] leading-[1.05] font-bold tracking-[-0.03em]">
        Auto in vendita ad {AZIENDA.citta}
      </h1>
      <p className="mt-3 max-w-[60ch] text-[1.0625rem] leading-relaxed text-muted">
        Le ultime aggiornate sono in cima. Ogni scheda ha gli interventi con km e data
        e i danni dichiarati.
      </p>
      <div className="mt-8">
        {/* useSearchParams: i filtri leggono l'URL nel browser */}
        <Suspense fallback={<p className="text-muted">Carico le auto…</p>}>
          <Vetrina auto={auto} />
        </Suspense>
      </div>
    </div>
    </div>
  );
}
