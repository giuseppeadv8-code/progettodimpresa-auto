"use client";

import { FileDown } from "lucide-react";
import { useId, useState } from "react";
import { FormRichiesta } from "@/components/sito/FormRichiesta";

/**
 * Scheda tecnica PDF. Due versioni, scelte con SCHEDA_PDF_MODALITA (domanda aperta 3):
 * "libera" scarica subito; "con_dati" chiede nome e telefono e crea un lead.
 */
export function SchedaTecnica({
  slug,
  autoId,
  modalita,
}: {
  slug: string;
  autoId: string;
  modalita: "libera" | "con_dati";
}) {
  const [aperto, setAperto] = useState(false);
  const idForm = useId();

  if (modalita === "libera") {
    return (
      <a href={`/auto/${slug}/scheda-tecnica`} className="pulsante pulsante-secondario w-full" download>
        <FileDown aria-hidden="true" className="size-[1.125rem]" />
        Scarica la scheda tecnica
      </a>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setAperto((v) => !v)}
        aria-expanded={aperto}
        aria-controls={idForm}
        className="pulsante pulsante-secondario w-full"
      >
        <FileDown aria-hidden="true" className="size-[1.125rem]" />
        Scarica la scheda tecnica
      </button>
      {aperto && (
        <div id={idForm} className="mt-3 rounded-lg border border-border bg-bg p-4">
          <p className="mb-4 text-sm leading-relaxed text-muted">
            Lascia nome e telefono: scarichi subito il PDF e Alessio sa che ti interessa questa auto.
          </p>
          <FormRichiesta
            tipo="scheda_tecnica"
            autoId={autoId}
            pulsante="Scarica il PDF"
            conMessaggio={false}
            conEmail={false}
          />
        </div>
      )}
    </div>
  );
}
