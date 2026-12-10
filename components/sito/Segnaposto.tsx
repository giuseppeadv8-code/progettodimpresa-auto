/** Segnaposto ben visibile per un contenuto che manca ancora (CLAUDE.md, regola 1). */
export function DaConfermare({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm border border-dashed border-accent-testo/60 px-1.5 py-0.5 text-[0.8125rem] text-accent-testo">
      {children}
    </span>
  );
}

export function BloccoSegnaposto({
  titolo,
  children,
}: {
  titolo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-dashed border-accent-testo/50 p-5 sm:p-6">
      <p className="text-sm font-bold text-accent-testo">Segnaposto: {titolo}</p>
      <div className="mt-2 max-w-[60ch] text-sm leading-relaxed text-muted">{children}</div>
    </div>
  );
}
