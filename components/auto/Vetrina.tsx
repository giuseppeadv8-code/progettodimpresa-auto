"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import {
  FILTRI_VUOTI,
  ORDINAMENTI,
  applicaFiltri,
  calcolaFaccette,
  contaFiltriAttivi,
  filtroUtile,
  leggiFiltri,
  scriviFiltri,
  type Filtri,
  type Opzione,
} from "@/lib/auto/filtri";
import type { Auto } from "@/lib/auto/types";
import { formatNumero } from "@/lib/format";
import { CardAuto } from "./CardAuto";

/**
 * Vetrina: filtri leggeri sincronizzati con l'URL (link condivisibili).
 * Con ~10 auto si filtra nel browser; un filtro con un solo valore non compare.
 */
export function Vetrina({ auto }: { auto: Auto[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [inCorso, startTransition] = useTransition();

  const filtri = useMemo(() => leggiFiltri(params), [params]);
  const faccette = useMemo(() => calcolaFaccette(auto.filter((a) => a.stato !== "venduta")), [auto]);
  const risultati = useMemo(() => applicaFiltri(auto, filtri), [auto, filtri]);
  const attivi = contaFiltriAttivi(filtri);
  const disponibili = risultati.filter((a) => a.stato !== "venduta").length;

  function aggiorna(parziale: Partial<Filtri>) {
    const qs = scriviFiltri({ ...filtri, ...parziale }).toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  const pannello = (
    <div className="grid gap-5">
      {filtroUtile(faccette.marche) && (
        <Scelta
          etichetta="Marca"
          valore={filtri.marca}
          opzioni={faccette.marche}
          onCambia={(v) => aggiorna({ marca: v })}
        />
      )}
      {filtroUtile(faccette.carrozzerie) && (
        <Scelta
          etichetta="Carrozzeria"
          valore={filtri.carrozzeria}
          opzioni={faccette.carrozzerie}
          onCambia={(v) => aggiorna({ carrozzeria: v as Filtri["carrozzeria"] })}
        />
      )}
      {faccette.fascePrezzo.length > 0 && (
        <label className="block">
          <span className="etichetta">Prezzo fino a</span>
          <select
            className="campo cifre mt-1.5"
            value={filtri.prezzoMax ?? ""}
            onChange={(e) => aggiorna({ prezzoMax: e.target.value ? Number(e.target.value) : null })}
          >
            <option value="">Qualsiasi</option>
            {faccette.fascePrezzo.map((p) => (
              <option key={p} value={p}>
                {formatNumero(p)} €
              </option>
            ))}
          </select>
        </label>
      )}
      {filtroUtile(faccette.alimentazioni) && (
        <Scelta
          etichetta="Alimentazione"
          valore={filtri.alimentazione}
          opzioni={faccette.alimentazioni}
          onCambia={(v) => aggiorna({ alimentazione: v as Filtri["alimentazione"] })}
        />
      )}
      {filtroUtile(faccette.cambi) && (
        <Scelta
          etichetta="Cambio"
          valore={filtri.cambio}
          opzioni={faccette.cambi}
          onCambia={(v) => aggiorna({ cambio: v as Filtri["cambio"] })}
        />
      )}
      {faccette.neopatentati > 0 && faccette.neopatentati < auto.length && (
        <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-border bg-card px-3.5">
          <input
            type="checkbox"
            checked={filtri.neopatentati}
            onChange={(e) => aggiorna({ neopatentati: e.target.checked })}
            className="size-5 accent-accent"
          />
          <span className="text-[0.9375rem]">Adatte ai neopatentati</span>
          <span className="cifre ml-auto text-sm text-muted">{faccette.neopatentati}</span>
        </label>
      )}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-10">
      {/* Filtri: pannello fisso su desktop, a scomparsa su telefono */}
      <aside aria-label="Filtri" className="hidden lg:block">
        <div className="sticky top-24">{pannello}</div>
      </aside>
      <details className="group rounded-lg border border-border bg-surface lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 font-medium [&::-webkit-details-marker]:hidden">
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          Filtri
          {attivi > 0 && (
            <span className="cifre rounded-sm bg-accent px-1.5 text-xs font-bold text-nero">{attivi}</span>
          )}
          <span className="ml-auto text-sm text-muted group-open:hidden">Mostra</span>
          <span className="ml-auto hidden text-sm text-muted group-open:inline">Chiudi</span>
        </summary>
        <div className="border-t border-border p-4">{pannello}</div>
      </details>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="cifre text-[0.9375rem]" aria-live="polite">
            <strong className="font-bold">{disponibili}</strong> auto in vendita
            {risultati.length > disponibili && (
              <span className="text-muted">
                {" "}
                e {risultati.length - disponibili} {risultati.length - disponibili === 1 ? "venduta" : "vendute"}
              </span>
            )}
          </p>
          <div className="flex items-center gap-3">
            {attivi > 0 && (
              <button
                type="button"
                onClick={() => aggiorna({ ...FILTRI_VUOTI, ordine: filtri.ordine })}
                className="inline-flex min-h-10 items-center gap-1 rounded-sm px-2 text-sm text-muted hover:text-text"
              >
                <X aria-hidden="true" className="size-4" />
                Togli i filtri
              </button>
            )}
            <label className="flex items-center gap-2">
              <span className="sr-only">Ordina per</span>
              <select
                className="campo min-h-10 w-auto py-2 text-sm"
                value={filtri.ordine}
                onChange={(e) => aggiorna({ ordine: e.target.value as Filtri["ordine"] })}
              >
                {ORDINAMENTI.map((o) => (
                  <option key={o.valore} value={o.valore}>
                    {o.etichetta}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {risultati.length === 0 ? (
          <div className="mt-6 rounded-lg border border-border p-8 text-center">
            <p className="font-bold">Nessuna auto con questi filtri.</p>
            <p className="mt-2 text-muted">Togli un filtro, oppure scrivi ad Alessio: può cercarla per te.</p>
            <button
              type="button"
              onClick={() => aggiorna({ ...FILTRI_VUOTI })}
              className="pulsante pulsante-secondario mt-5"
            >
              Mostra tutte le auto
            </button>
          </div>
        ) : (
          <ul
            className={`mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 ${inCorso ? "opacity-70" : ""} transition-opacity`}
          >
            {risultati.map((a, i) => (
              <li key={a.id}>
                <CardAuto auto={a} priority={i < 2} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Scelta({
  etichetta,
  valore,
  opzioni,
  onCambia,
}: {
  etichetta: string;
  valore: string | null;
  opzioni: Opzione[];
  onCambia: (v: string | null) => void;
}) {
  return (
    <fieldset>
      <legend className="etichetta">{etichetta}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {opzioni.map((o) => {
          const attivo = valore === o.valore;
          return (
            <button
              key={o.valore}
              type="button"
              aria-pressed={attivo}
              onClick={() => onCambia(attivo ? null : o.valore)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-md border px-3 text-sm transition-colors duration-150 ${
                attivo
                  ? "border-text bg-text font-bold text-bg"
                  : "border-border bg-card text-text hover:border-border-strong"
              }`}
            >
              {o.etichetta}
              <span className={`cifre text-xs ${attivo ? "text-bg/70" : "text-muted"}`}>{o.conteggio}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
