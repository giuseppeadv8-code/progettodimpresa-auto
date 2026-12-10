import { inModalitaProva } from "@/lib/auto/repository";

/** Fascia ben visibile finché il sito mostra auto di prova (Supabase non collegato). */
export function BannerProva() {
  if (!inModalitaProva()) return null;
  return (
    <div role="note" className="border-b border-accent-testo/40 bg-surface">
      <p className="contenitore py-2 text-[0.8125rem] leading-snug text-text">
        <strong className="font-bold text-accent-testo">Sito in prova.</strong> Le auto mostrate sono esempi per
        provare le pagine: non sono in vendita e le foto arriveranno con le auto vere.
      </p>
    </div>
  );
}
