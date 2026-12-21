/** Pezzi comuni del form di valutazione: campo con etichetta ed errore, scelte a pulsanti. */

export function Campo({
  id,
  etichetta,
  facoltativo = false,
  errore,
  aiuto,
  children,
  className = "",
}: {
  id: string;
  etichetta: string;
  facoltativo?: boolean;
  errore?: string;
  aiuto?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline gap-2 text-sm font-medium">
        {etichetta}
        {facoltativo && <span className="text-xs font-normal text-muted">facoltativo</span>}
      </label>
      {children}
      {aiuto && !errore && <p className="mt-1.5 text-[0.8125rem] text-muted">{aiuto}</p>}
      {errore && (
        <p id={`${id}-err`} className="mt-1.5 text-sm text-error">
          {errore}
        </p>
      )}
    </div>
  );
}

/** Attributi di accessibilità di un campo con un possibile errore. */
export function attributiErrore(id: string, errore?: string) {
  return {
    "aria-invalid": errore ? (true as const) : undefined,
    "aria-describedby": errore ? `${id}-err` : undefined,
  };
}

/**
 * Gruppo di scelte (radio) disegnate come righe o caselle di un modulo.
 * La scelta attiva ha il bordo chiaro e un segno giallo a sinistra (indicatore di stato).
 */
export function Scelte<V extends string>({
  nome,
  legenda,
  opzioni,
  valore,
  onCambio,
  errore,
  colonne = 1,
  facoltativo = false,
}: {
  nome: string;
  legenda: string;
  opzioni: readonly { valore: V; etichetta: string; aiuto?: string }[];
  valore: V | "";
  onCambio: (v: V) => void;
  errore?: string;
  colonne?: 1 | 2 | 3;
  facoltativo?: boolean;
}) {
  const griglia = colonne === 3 ? "grid-cols-3" : colonne === 2 ? "sm:grid-cols-2" : "";
  return (
    <fieldset aria-invalid={errore ? true : undefined} aria-describedby={errore ? `${nome}-err` : undefined}>
      <legend className="mb-1.5 flex items-baseline gap-2 text-sm font-medium">
        {legenda}
        {facoltativo && <span className="text-xs font-normal text-muted">facoltativo</span>}
      </legend>
      <div className={`grid gap-2 ${griglia}`}>
        {opzioni.map((o) => {
          const attiva = valore === o.valore;
          return (
            <label
              key={o.valore}
              className={`relative flex min-h-12 cursor-pointer flex-col justify-center rounded-md border px-3.5 py-2.5 transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-accent-testo ${
                attiva ? "border-muted bg-card" : "border-border hover:border-border-strong"
              } ${errore ? "border-error" : ""}`}
            >
              <input
                type="radio"
                name={nome}
                value={o.valore}
                checked={attiva}
                onChange={() => onCambio(o.valore)}
                className="sr-only"
              />
              {attiva && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent" />}
              <span className="text-[0.9375rem] font-medium">{o.etichetta}</span>
              {o.aiuto && <span className="mt-0.5 text-[0.8125rem] leading-snug text-muted">{o.aiuto}</span>}
            </label>
          );
        })}
      </div>
      {errore && (
        <p id={`${nome}-err`} className="mt-1.5 text-sm text-error">
          {errore}
        </p>
      )}
    </fieldset>
  );
}
