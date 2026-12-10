"use client";

import { Plus } from "lucide-react";
import { useId, useState } from "react";
import { euroToCentesimi, formatNumero, testoToIntero } from "@/lib/format";

/** Campi del form admin: grandi, leggibili, pensati per il pollice. */

export function Etichetta({ htmlFor, children, nota }: { htmlFor: string; children: React.ReactNode; nota?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline gap-2 text-sm font-medium">
      {children}
      {nota && <span className="text-xs font-normal text-muted">{nota}</span>}
    </label>
  );
}

export function CampoTesto({
  etichetta,
  valore,
  onCambia,
  nota,
  placeholder,
  lista,
  autoComplete = "off",
}: {
  etichetta: string;
  valore: string | null;
  onCambia: (v: string | null) => void;
  nota?: string;
  placeholder?: string;
  lista?: string[];
  autoComplete?: string;
}) {
  const id = useId();
  return (
    <div>
      <Etichetta htmlFor={id} nota={nota}>
        {etichetta}
      </Etichetta>
      <input
        id={id}
        value={valore ?? ""}
        onChange={(e) => onCambia(e.target.value ? e.target.value : null)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        list={lista ? `${id}-lista` : undefined}
        className="campo"
      />
      {lista && (
        <datalist id={`${id}-lista`}>
          {lista.map((v) => (
            <option key={v} value={v} />
          ))}
        </datalist>
      )}
    </div>
  );
}

/**
 * Numero intero (km, kW, anno…) o prezzo in euro salvato in centesimi.
 * Mostra il numero con il punto delle migliaia quando esci dal campo.
 */
export function CampoNumero({
  etichetta,
  valore,
  onCambia,
  nota,
  unita,
  euro = false,
  placeholder,
}: {
  etichetta: string;
  valore: number | null;
  onCambia: (v: number | null) => void;
  nota?: string;
  unita?: string;
  euro?: boolean;
  placeholder?: string;
}) {
  const id = useId();
  const mostra = (v: number | null) => (v == null ? "" : formatNumero(euro ? Math.round(v / 100) : v));
  const [testo, setTesto] = useState(() => mostra(valore));
  const [errore, setErrore] = useState(false);

  // Se il valore cambia da fuori (es. CV calcolati dai kW), aggiorna il testo durante il render.
  const [valorePrecedente, setValorePrecedente] = useState(valore);
  if (valore !== valorePrecedente) {
    setValorePrecedente(valore);
    const atteso = euro ? euroToCentesimi(testo) : testoToIntero(testo);
    if (atteso !== valore) setTesto(mostra(valore));
  }

  return (
    <div>
      <Etichetta htmlFor={id} nota={nota}>
        {etichetta}
      </Etichetta>
      <div className="relative">
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={testo}
          placeholder={placeholder}
          onChange={(e) => {
            const t = e.target.value;
            setTesto(t);
            const n = euro ? euroToCentesimi(t) : testoToIntero(t);
            const valido = t.trim() === "" || n != null;
            setErrore(!valido);
            if (valido) onCambia(t.trim() === "" ? null : n);
          }}
          onBlur={() => !errore && setTesto(mostra(valore))}
          aria-invalid={errore || undefined}
          className={`campo cifre ${unita ? "pr-12" : ""}`}
        />
        {unita && (
          <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-muted">
            {unita}
          </span>
        )}
      </div>
      {errore && <p className="mt-1 text-sm text-error">Scrivi solo numeri, ad esempio 148.000</p>}
    </div>
  );
}

export function CampoScelta<T extends string>({
  etichetta,
  valore,
  onCambia,
  opzioni,
  nota,
}: {
  etichetta: string;
  valore: T | null;
  onCambia: (v: T | null) => void;
  opzioni: Record<T, string>;
  nota?: string;
}) {
  const id = useId();
  return (
    <div>
      <Etichetta htmlFor={id} nota={nota}>
        {etichetta}
      </Etichetta>
      <select
        id={id}
        value={valore ?? ""}
        onChange={(e) => onCambia(e.target.value ? (e.target.value as T) : null)}
        className="campo"
      >
        <option value="">—</option>
        {(Object.entries(opzioni) as [T, string][]).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Sì / No / non indicato, con pulsanti grandi. */
export function CampoSiNo({
  etichetta,
  valore,
  onCambia,
  nota,
}: {
  etichetta: string;
  valore: boolean | null;
  onCambia: (v: boolean | null) => void;
  nota?: string;
}) {
  const id = useId();
  const bottone = (v: boolean, testo: string) => (
    <button
      type="button"
      aria-pressed={valore === v}
      onClick={() => onCambia(valore === v ? null : v)}
      className={`min-h-11 flex-1 rounded-md border px-3 text-[0.9375rem] font-medium ${
        valore === v ? "border-text bg-text text-bg" : "border-border bg-card hover:border-border-strong"
      }`}
    >
      {testo}
    </button>
  );
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="mb-1.5 flex items-baseline gap-2 text-sm font-medium">
        {etichetta}
        {nota && <span className="text-xs font-normal text-muted">{nota}</span>}
      </p>
      <div className="flex gap-2">
        {bottone(true, "Sì")}
        {bottone(false, "No")}
      </div>
    </div>
  );
}

export function CampoMese({
  etichetta,
  valore,
  onCambia,
}: {
  etichetta: string;
  valore: string | null;
  onCambia: (v: string | null) => void;
}) {
  const id = useId();
  return (
    <div>
      <Etichetta htmlFor={id}>{etichetta}</Etichetta>
      <input
        id={id}
        type="month"
        value={valore ? valore.slice(0, 7) : ""}
        onChange={(e) => onCambia(e.target.value || null)}
        className="campo cifre"
      />
    </div>
  );
}

export function Blocco({
  titolo,
  descrizione,
  aperto = false,
  children,
}: {
  titolo: string;
  descrizione?: string;
  aperto?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={aperto} className="group rounded-lg border border-border bg-surface">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 sm:px-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-lg font-bold">{titolo}</span>
          {descrizione && <span className="block text-sm text-muted">{descrizione}</span>}
        </span>
        <Plus aria-hidden="true" className="size-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-45" />
      </summary>
      <div className="grid gap-5 border-t border-border p-4 sm:p-5">{children}</div>
    </details>
  );
}
