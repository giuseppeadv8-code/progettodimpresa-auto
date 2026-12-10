import Link from "next/link";

/**
 * Striscia che scorre con le marche in vendita (il "brand slider" della hero-01, ma con dati veri:
 * solo marche presenti in vetrina, in testo, senza loghi di terzi). Ogni marca apre la vetrina filtrata.
 * Si ferma al passaggio del mouse e con "movimento ridotto" diventa una riga statica.
 */
export function MarqueeMarche({ marche }: { marche: { valore: string; conteggio: number }[] }) {
  const voci = (copia: boolean) =>
    marche.map((m) => (
      <li key={`${m.valore}-${copia ? "b" : "a"}`} className="shrink-0">
        <Link
          href={`/auto?marca=${encodeURIComponent(m.valore)}`}
          tabIndex={copia ? -1 : undefined}
          className="group inline-flex items-baseline gap-2 px-6 text-2xl font-bold tracking-[-0.02em] text-text/45 transition-colors duration-200 hover:text-text sm:px-9 sm:text-3xl"
        >
          {m.valore}
          <span className="cifre text-sm font-medium text-muted group-hover:text-accent-testo">{m.conteggio}</span>
        </Link>
      </li>
    ));

  return (
    <nav aria-label="Marche in vendita" className="relative border-y border-border py-6 sm:py-8">
      <p className="sr-only">Marche delle auto in vendita</p>
      <div className="group/marquee flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <ul className="flex shrink-0 animate-[scorri_38s_linear_infinite] items-center group-hover/marquee:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center">
          {voci(false)}
        </ul>
        <ul
          aria-hidden="true"
          className="flex shrink-0 animate-[scorri_38s_linear_infinite] items-center group-hover/marquee:[animation-play-state:paused] motion-reduce:hidden"
        >
          {voci(true)}
        </ul>
      </div>
    </nav>
  );
}
