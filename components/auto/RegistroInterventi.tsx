"use client";

import { useId, useMemo, useState } from "react";
import { registroInterventi, righelloKm, type VoceRegistro } from "@/lib/auto/logica";
import type { Auto } from "@/lib/auto/types";
import { formatDataMese, formatKm, formatNumero } from "@/lib/format";

type DatiRegistro = Pick<Auto, "km" | "manutenzioni" | "altri_interventi">;

function unisci(voci: string[]): string {
  if (voci.length <= 1) return voci[0] ?? "";
  return `${voci.slice(0, -1).join(", ")} e ${voci.at(-1)!.toLowerCase()}`;
}

/**
 * Il registro dell'auto: un righello dei km con gli interventi nel punto in cui sono stati fatti,
 * e sotto la bolla di lavoro con voce, km e data. Toccare un punto evidenzia la riga e viceversa.
 */
export function RegistroInterventi({
  auto,
  titoloId,
  compatto = false,
  soloRighello = false,
}: {
  auto: DatiRegistro;
  titoloId?: string;
  compatto?: boolean;
  /** Solo il righello, senza la bolla con le righe (es. nella hero della home). */
  soloRighello?: boolean;
}) {
  const voci = useMemo(() => registroInterventi(auto), [auto]);
  const { tacche, punti: gruppi, inizio, fondoScala } = useMemo(() => righelloKm(auto), [auto]);
  const chiave = (g: { ids: string[] }) => g.ids.join("+");
  const idBase = useId();

  // Di default: l'intervento più importante (distribuzione), altrimenti il più recente.
  const iniziale =
    gruppi.find((g) => g.ids.includes("distribuzione")) ??
    [...gruppi].reverse().find((g) => g.tipo === "intervento") ??
    gruppi[0];
  const [attivo, setAttivo] = useState<string | null>(iniziale ? chiave(iniziale) : null);
  const gruppoAttivo = gruppi.find((g) => chiave(g) === attivo) ?? null;
  const vociPerId = new Map(voci.map((v) => [v.id, v]));

  if (voci.length === 0 && auto.km == null) {
    return <p className="text-sm text-muted">Nessun intervento registrato per questa auto.</p>;
  }

  const oggi = gruppi.find((g) => g.tipo === "oggi");
  const datiAttivo = gruppoAttivo ? vociPerId.get(gruppoAttivo.ids[0]) : undefined;
  const passoEtichette = tacche.length > 6 ? 2 : 1;

  return (
    <div>
      {/* Righello dei km */}
      <div aria-labelledby={titoloId} role="group">
        <div className="min-h-[3.25rem]" aria-live="polite">
          {gruppoAttivo && (
            <>
              <p className="text-[0.9375rem] leading-snug font-bold">
                {gruppoAttivo.tipo === "oggi" ? "Chilometri di oggi" : unisci(gruppoAttivo.voci)}
              </p>
              <p className="cifre mt-0.5 flex flex-wrap gap-x-3 text-sm text-muted">
                <span className={gruppoAttivo.tipo === "oggi" ? "text-text" : "text-accent-testo"}>
                  {gruppoAttivo.tipo === "previsto" ? "a " : ""}
                  {formatKm(gruppoAttivo.km)}
                </span>
                {datiAttivo?.data && <span>{formatDataMese(datiAttivo.data)}</span>}
                {gruppoAttivo.tipo === "previsto" && <span>previsto</span>}
                {gruppoAttivo.tipo === "intervento" && oggi && (
                  <span>{formatNumero(oggi.km - gruppoAttivo.km)} km fa</span>
                )}
              </p>
            </>
          )}
        </div>

        <div className="relative mt-3 h-12 select-none">
          {/* asse */}
          <div aria-hidden="true" className="absolute inset-x-0 top-5 h-px bg-border-strong" />
          {/* la scala non parte da 0: segno di interruzione, come sui grafici tecnici */}
          {inizio > 0 && (
            <svg
              aria-hidden="true"
              viewBox="0 0 10 12"
              className="absolute top-[0.875rem] -left-1.5 h-3 w-2.5 text-muted"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
            >
              <path d="M1 11 5 1M5 11 9 1" />
            </svg>
          )}
          {/* strada fatta fino a oggi */}
          {oggi && (
            <div
              aria-hidden="true"
              className="absolute top-[1.1875rem] left-0 h-[3px] origin-left rounded-full bg-text motion-safe:animate-[traccia_900ms_cubic-bezier(0.16,1,0.3,1)_both]"
              style={{ width: `${oggi.posizione * 100}%` }}
            />
          )}
          {/* tacche della scala */}
          {tacche.map((t, i) => (
            <div
              key={t}
              aria-hidden="true"
              className="absolute top-[1.625rem] flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${((t - inizio) / (fondoScala - inizio)) * 100}%` }}
            >
              <span className="h-1.5 w-px bg-border-strong" />
              {i % passoEtichette === 0 && (
                <span
                  className={`cifre mt-1 text-[0.6875rem] text-muted ${i === 0 ? "translate-x-1/2" : ""} ${i === tacche.length - 1 ? "-translate-x-1/2" : ""}`}
                >
                  {t === 0 ? "0" : `${formatNumero(t / 1000)}k`}
                </span>
              )}
            </div>
          ))}
          {/* punti */}
          {gruppi.map((g, i) => {
            const selezionato = chiave(g) === attivo;
            return (
              <button
                key={chiave(g)}
                type="button"
                onClick={() => setAttivo(chiave(g))}
                aria-pressed={selezionato}
                aria-label={`${g.tipo === "oggi" ? "Oggi" : unisci(g.voci)}: ${formatKm(g.km)}`}
                className="group absolute top-0 flex h-10 w-7 -translate-x-1/2 justify-center motion-safe:animate-[tacca_400ms_ease-out_both]"
                style={{ left: `${g.posizione * 100}%`, animationDelay: `${300 + i * 70}ms` }}
              >
                {g.tipo === "oggi" ? (
                  <span
                    className={`mt-[0.9375rem] size-3 rounded-full border-2 border-bg ring-2 ${selezionato ? "bg-accent ring-accent-testo" : "bg-text ring-text"}`}
                  />
                ) : g.tipo === "previsto" ? (
                  <span
                    className={`mt-2.5 h-5 w-0 border-l-2 border-dashed ${selezionato ? "border-accent-testo" : "border-muted group-hover:border-text"}`}
                  />
                ) : (
                  <span
                    className={`mt-2 w-[3px] rounded-full transition-[height,background-color] duration-200 ${selezionato ? "h-6 bg-accent" : "h-[1.125rem] bg-text group-hover:bg-accent"}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bolla di lavoro */}
      {!soloRighello && voci.length > 0 && (
        <ol className={`border-t border-border ${compatto ? "mt-4" : "mt-6"}`}>
          {voci.map((v) => (
            <RigaBolla
              key={v.id}
              voce={v}
              id={`${idBase}-${v.id}`}
              attiva={gruppoAttivo?.ids.includes(v.id) ?? false}
              onSeleziona={() => {
                const g = gruppi.find((x) => x.ids.includes(v.id));
                if (g) setAttivo(chiave(g));
              }}
            />
          ))}
        </ol>
      )}
    </div>
  );
}

function RigaBolla({
  voce,
  id,
  attiva,
  onSeleziona,
}: {
  voce: VoceRegistro;
  id: string;
  attiva: boolean;
  onSeleziona: () => void;
}) {
  const previsto = voce.tipo === "previsto";
  return (
    <li id={id} className="border-b border-border">
      <button
        type="button"
        onClick={onSeleziona}
        disabled={voce.km == null}
        className={`flex w-full items-baseline gap-3 px-1 py-3 text-left text-[0.9375rem] transition-colors duration-150 ${attiva ? "bg-card" : "hover:bg-surface"} disabled:cursor-default`}
      >
        <span className={`min-w-0 ${previsto ? "text-muted" : ""}`}>
          {previsto && <span className="etichetta mr-2 text-[0.6875rem]">Previsto</span>}
          {voce.voce}
        </span>
        <span aria-hidden="true" className="guida" />
        <span className={`cifre shrink-0 font-medium ${attiva ? "text-accent-testo" : ""}`}>
          {voce.km != null ? formatKm(voce.km) : "km n.d."}
        </span>
        <span className="cifre hidden w-[4.5rem] shrink-0 text-right text-sm text-muted xs:inline">
          {voce.data ? formatDataMese(voce.data) : ""}
        </span>
      </button>
    </li>
  );
}
