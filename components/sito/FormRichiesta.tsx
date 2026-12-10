"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef } from "react";
import { CheckCircle2, Download } from "lucide-react";
import { inviaRichiesta } from "@/app/azioni/lead";
import { CAMPI_TRACCIAMENTO, leggiProvenienzaSalvata } from "@/lib/lead/provenienza";
import { STATO_INIZIALE } from "@/lib/lead/stato-form";

type Tipo = "informazioni" | "scheda_tecnica" | "contatto";

/**
 * Form breve: nome, telefono, email facoltativa, messaggio, consenso.
 * Aggiunge da solo la provenienza della visita (pagina, UTM, fbclid/gclid, referrer).
 */
export function FormRichiesta({
  tipo,
  autoId,
  pulsante,
  messaggioIniziale,
  conMessaggio = true,
  conEmail = true,
}: {
  tipo: Tipo;
  autoId?: string;
  pulsante: string;
  messaggioIniziale?: string;
  conMessaggio?: boolean;
  conEmail?: boolean;
}) {
  const [stato, azione, inviando] = useActionState(inviaRichiesta, STATO_INIZIALE);
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);

  // Dopo un invio con errori, il cursore va sul primo campo da correggere.
  useEffect(() => {
    if (stato.stato !== "errore") return;
    formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [stato]);

  function conProvenienza(fd: FormData) {
    const p = leggiProvenienzaSalvata();
    fd.set("pagina", `${window.location.pathname}${window.location.search}`.slice(0, 500));
    if (p?.pagina_ingresso) fd.set("pagina_ingresso", p.pagina_ingresso);
    if (p?.referrer) fd.set("referrer", p.referrer);
    for (const c of CAMPI_TRACCIAMENTO) {
      const v = p?.[c];
      if (v) fd.set(c, v);
    }
    azione(fd);
  }

  if (stato.stato === "inviato") {
    return (
      <div role="status" className="rounded-lg border border-border bg-card p-5">
        <p className="flex items-start gap-2.5 font-bold">
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-ok" />
          {stato.messaggio}
        </p>
        {stato.scarica && (
          <a href={stato.scarica} className="pulsante pulsante-primario mt-4 w-full" download>
            <Download aria-hidden="true" className="size-4" />
            Scarica la scheda tecnica (PDF)
          </a>
        )}
      </div>
    );
  }

  const errore = (campo: string) => stato.errori[campo];

  return (
    <form ref={formRef} action={conProvenienza} noValidate className="grid gap-4">
      <input type="hidden" name="tipo" value={tipo} />
      {autoId && <input type="hidden" name="auto_id" value={autoId} />}
      {/* trappola per i bot: invisibile alle persone e ai lettori di schermo */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Sito web
          <input type="text" name="sito_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Campo id={`${id}-nome`} etichetta="Nome" errore={errore("nome")}>
        <input
          id={`${id}-nome`}
          name="nome"
          autoComplete="name"
          required
          className="campo"
          aria-invalid={errore("nome") ? true : undefined}
          aria-describedby={errore("nome") ? `${id}-nome-err` : undefined}
        />
      </Campo>
      <Campo id={`${id}-tel`} etichetta="Telefono" errore={errore("telefono")}>
        <input
          id={`${id}-tel`}
          name="telefono"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          placeholder="333 123 4567"
          className="campo cifre"
          aria-invalid={errore("telefono") ? true : undefined}
          aria-describedby={errore("telefono") ? `${id}-tel-err` : undefined}
        />
      </Campo>
      {conEmail && (
        <Campo id={`${id}-email`} etichetta="Email" facoltativo errore={errore("email")}>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            className="campo"
            aria-invalid={errore("email") ? true : undefined}
            aria-describedby={errore("email") ? `${id}-email-err` : undefined}
          />
        </Campo>
      )}
      {conMessaggio && (
        <Campo id={`${id}-msg`} etichetta="Messaggio" facoltativo errore={errore("messaggio")}>
          <textarea
            id={`${id}-msg`}
            name="messaggio"
            rows={3}
            defaultValue={messaggioIniziale}
            className="campo min-h-24 resize-y"
          />
        </Campo>
      )}

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug">
          <input
            type="checkbox"
            name="consenso_privacy"
            required
            className="mt-0.5 size-5 shrink-0 accent-accent"
            aria-invalid={errore("consenso_privacy") ? true : undefined}
            aria-describedby={errore("consenso_privacy") ? `${id}-cons-err` : undefined}
          />
          {/* Stesso testo di TESTO_CONSENSO, salvato con il lead */}
          <span className="text-muted">
            Ho letto l&apos;
            <Link href="/privacy" className="text-text underline" target="_blank">
              informativa privacy
            </Link>{" "}
            e accetto che Progetto d&apos;Impresa SRLS mi ricontatti per questa richiesta.
          </span>
        </label>
        {errore("consenso_privacy") && (
          <p id={`${id}-cons-err`} className="mt-1.5 text-sm text-error">
            {errore("consenso_privacy")}
          </p>
        )}
      </div>

      {stato.stato === "errore" && stato.messaggio && (
        <p role="alert" aria-live="polite" className="rounded-md border border-error/50 px-3 py-2 text-sm text-text">
          {stato.messaggio}
        </p>
      )}

      <button type="submit" className="pulsante pulsante-primario w-full" disabled={inviando}>
        {inviando ? "Invio in corso…" : pulsante}
      </button>
    </form>
  );
}

function Campo({
  id,
  etichetta,
  facoltativo = false,
  errore,
  children,
}: {
  id: string;
  etichetta: string;
  facoltativo?: boolean;
  errore?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline gap-2 text-sm font-medium">
        {etichetta}
        {facoltativo && <span className="text-xs font-normal text-muted">facoltativo</span>}
      </label>
      {children}
      {errore && (
        <p id={`${id}-err`} className="mt-1.5 text-sm text-error">
          {errore}
        </p>
      )}
    </div>
  );
}
