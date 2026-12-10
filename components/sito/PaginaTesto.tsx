/** Impaginazione per testi lunghi (privacy, cookie): misura di lettura e ritmo regolare. */
export function PaginaTesto({ titolo, aggiornata, children }: { titolo: string; aggiornata: string; children: React.ReactNode }) {
  return (
    <div className="chiaro pb-16">
    <article className="contenitore pt-8 sm:pt-12">
      <h1 className="text-[clamp(2rem,5vw,3rem)] leading-[1.05] font-bold tracking-[-0.03em]">{titolo}</h1>
      <p className="mt-2 text-sm text-muted">Ultimo aggiornamento: {aggiornata}</p>
      <div className="mt-8 max-w-[68ch] space-y-4 leading-relaxed [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
        {children}
      </div>
    </article>
    </div>
  );
}
