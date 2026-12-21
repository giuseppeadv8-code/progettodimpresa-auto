"use client";

import { useId, useState, useTransition } from "react";
import { aggiornaPratica } from "@/app/admin/azioni";
import { ETICHETTE_VALUTAZIONE, STATI_PRATICA, type StatoPratica } from "@/lib/valutazione/costanti";

/** Stato della pratica e note di Alessio, salvati con un tocco dal telefono. */
export function PraticaValutazione({
  id,
  statoIniziale,
  noteIniziali,
}: {
  id: string;
  statoIniziale: StatoPratica;
  noteIniziali: string | null;
}) {
  const [stato, setStato] = useState(statoIniziale);
  const [note, setNote] = useState(noteIniziali ?? "");
  const [esito, setEsito] = useState<string | null>(null);
  const [inCorso, startTransition] = useTransition();
  const uid = useId();

  function salva(nuovoStato = stato, nuoveNote = note) {
    setEsito(null);
    startTransition(async () => {
      const r = await aggiornaPratica(id, { stato_pratica: nuovoStato, note_interne: nuoveNote });
      setEsito(r.ok ? "Salvato" : `Non salvato: ${r.errore}`);
    });
  }

  return (
    <div className="grid gap-3 sm:grid-cols-[14rem_1fr] sm:items-start">
      <div>
        <label htmlFor={`${uid}-stato`} className="mb-1.5 block text-sm font-medium">
          A che punto sei
        </label>
        <select
          id={`${uid}-stato`}
          value={stato}
          onChange={(e) => {
            const v = e.target.value as StatoPratica;
            setStato(v);
            salva(v, note);
          }}
          className="campo"
        >
          {STATI_PRATICA.map((s) => (
            <option key={s} value={s}>
              {ETICHETTE_VALUTAZIONE.statoPratica[s]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${uid}-note`} className="mb-1.5 block text-sm font-medium">
          Note per te
        </label>
        <textarea
          id={`${uid}-note`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => note !== (noteIniziali ?? "") && salva()}
          rows={2}
          maxLength={4000}
          className="campo min-h-12 resize-y"
        />
      </div>
      <p className="text-xs text-muted sm:col-span-2" aria-live="polite">
        {inCorso ? "Salvo…" : esito}
      </p>
    </div>
  );
}
