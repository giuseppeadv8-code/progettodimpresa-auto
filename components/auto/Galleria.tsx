"use client";

import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { etichettaFoto } from "@/lib/auto/logica";
import type { Carrozzeria, Foto } from "@/lib/auto/types";
import { FotoAuto } from "./FotoAuto";

/**
 * Galleria nell'ordine dello standard foto: si scorre col dito (scroll-snap, nessuna libreria),
 * frecce e miniature su desktop, schermo intero con <dialog>. Solo la prima foto ha priorità.
 */
export function Galleria({ foto, nome, carrozzeria }: { foto: Foto[]; nome: string; carrozzeria: Carrozzeria | null }) {
  const traccia = useRef<HTMLDivElement>(null);
  const miniature = useRef<HTMLDivElement>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const [indice, setIndice] = useState(0);
  const totale = foto.length;

  const vaiA = useCallback(
    (i: number, comportamento: ScrollBehavior = "smooth") => {
      const t = traccia.current;
      if (!t) return;
      const n = Math.max(0, Math.min(totale - 1, i));
      t.scrollTo({ left: n * t.clientWidth, behavior: comportamento });
    },
    [totale],
  );

  // L'indice segue lo scorrimento (dito, frecce o tastiera).
  useEffect(() => {
    const t = traccia.current;
    if (!t) return;
    let frame = 0;
    const suScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setIndice(Math.round(t.scrollLeft / Math.max(t.clientWidth, 1))));
    };
    t.addEventListener("scroll", suScroll, { passive: true });
    return () => {
      t.removeEventListener("scroll", suScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // La miniatura attiva resta visibile.
  useEffect(() => {
    const fila = miniature.current;
    const m = fila?.children[indice] as HTMLElement | undefined;
    if (!fila || !m) return;
    const sinistra = m.offsetLeft - fila.offsetLeft;
    if (sinistra < fila.scrollLeft || sinistra + m.offsetWidth > fila.scrollLeft + fila.clientWidth) {
      fila.scrollTo({ left: sinistra - 8, behavior: "smooth" });
    }
  }, [indice]);

  if (totale === 0) {
    return <FotoAuto foto={null} alt={nome} carrozzeria={carrozzeria} sizes="100vw" priority />;
  }

  const corrente = foto[indice];

  return (
    <div>
      <div className="relative overflow-hidden rounded-lg bg-card">
        <div
          ref={traccia}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          tabIndex={0}
          role="region"
          aria-roledescription="galleria"
          aria-label={`Foto di ${nome}, ${totale} immagini. Usa le frecce per scorrere.`}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              vaiA(indice + 1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              vaiA(indice - 1);
            }
          }}
        >
          {foto.map((f, i) => (
            <div
              key={f.id}
              className="w-full shrink-0 snap-start"
              aria-roledescription="foto"
              aria-label={`${i + 1} di ${totale}: ${etichettaFoto(f)}`}
            >
              <FotoAuto
                foto={f}
                alt={`${nome}: ${etichettaFoto(f)}`}
                carrozzeria={carrozzeria}
                sizes="(min-width: 1024px) 800px, 100vw"
                priority={i === 0}
                mostraEtichetta
              />
            </div>
          ))}
        </div>

        {/* Contatore e inquadratura: chi guarda sa sempre dove si trova nel percorso */}
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2">
          <span className="cifre rounded-sm bg-bg/85 px-2 py-1 text-xs font-bold">
            {indice + 1}/{totale}
          </span>
          {corrente?.url && (
            <span className="rounded-sm bg-bg/85 px-2 py-1 text-xs text-text">{etichettaFoto(corrente)}</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => dialogo.current?.showModal()}
          className="absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-md bg-bg/85 text-text hover:bg-bg"
          aria-label="Guarda a schermo intero"
        >
          <Expand aria-hidden="true" className="size-[1.125rem]" />
        </button>

        <FrecciaGalleria lato="sinistra" disabilitata={indice === 0} onClick={() => vaiA(indice - 1)} />
        <FrecciaGalleria lato="destra" disabilitata={indice === totale - 1} onClick={() => vaiA(indice + 1)} />
      </div>

      {corrente?.credito && (
        <p className="mt-2 text-xs leading-snug text-muted">
          Foto di esempio:{" "}
          <a href={corrente.credito.fonte} target="_blank" rel="noopener" className="underline hover:text-text">
            {corrente.credito.autore}
          </a>
          ,{" "}
          {corrente.credito.licenzaUrl ? (
            <a href={corrente.credito.licenzaUrl} target="_blank" rel="noopener license" className="underline hover:text-text">
              {corrente.credito.licenza}
            </a>
          ) : (
            corrente.credito.licenza
          )}
          , da Wikimedia Commons, ridimensionata
        </p>
      )}

      {/* Miniature nell'ordine dello standard */}
      <div
        ref={miniature}
        className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]"
        aria-label="Miniature"
      >
        {foto.map((f, i) => (
          <button
            key={f.id}
            type="button"
            onClick={() => vaiA(i)}
            aria-label={`Foto ${i + 1}: ${etichettaFoto(f)}`}
            aria-current={i === indice ? "true" : undefined}
            className={`w-20 shrink-0 overflow-hidden rounded-sm border-2 transition-colors sm:w-24 ${
              i === indice ? "border-accent-testo" : "border-transparent opacity-70 hover:opacity-100"
            }`}
          >
            <FotoAuto foto={f} alt="" carrozzeria={carrozzeria} sizes="96px" mostraEtichetta={false} />
          </button>
        ))}
      </div>

      <dialog
        ref={dialogo}
        className="m-auto h-dvh max-h-none w-screen max-w-none overscroll-contain bg-bg p-0 text-text backdrop:bg-bg"
        aria-label={`Foto di ${nome} a schermo intero`}
        onClose={() => vaiA(indice, "instant")}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
            <p className="text-sm">
              <span className="cifre font-bold">
                {indice + 1}/{totale}
              </span>{" "}
              <span className="text-muted">{corrente ? etichettaFoto(corrente) : ""}</span>
            </p>
            <button
              type="button"
              onClick={() => dialogo.current?.close()}
              className="inline-flex size-11 items-center justify-center rounded-md hover:bg-surface"
              aria-label="Chiudi"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center p-2 sm:p-6">
            <div className="w-full max-w-[min(100%,calc((100dvh-9rem)*4/3))]">
              <FotoAuto
                foto={corrente ?? null}
                alt={`${nome}: ${corrente ? etichettaFoto(corrente) : ""}`}
                carrozzeria={carrozzeria}
                sizes="100vw"
              />
            </div>
          </div>
          <div className="flex justify-center gap-3 border-t border-border p-3">
            <button
              type="button"
              className="pulsante pulsante-secondario min-w-28"
              disabled={indice === 0}
              onClick={() => vaiA(indice - 1, "instant")}
            >
              <ChevronLeft aria-hidden="true" className="size-4" /> Indietro
            </button>
            <button
              type="button"
              className="pulsante pulsante-secondario min-w-28"
              disabled={indice === totale - 1}
              onClick={() => vaiA(indice + 1, "instant")}
            >
              Avanti <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

function FrecciaGalleria({
  lato,
  disabilitata,
  onClick,
}: {
  lato: "sinistra" | "destra";
  disabilitata: boolean;
  onClick: () => void;
}) {
  const Icona = lato === "sinistra" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabilitata}
      aria-label={lato === "sinistra" ? "Foto precedente" : "Foto successiva"}
      className={`absolute top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-md bg-bg/85 text-text transition-opacity hover:bg-bg disabled:opacity-0 sm:inline-flex ${
        lato === "sinistra" ? "left-3" : "right-3"
      }`}
    >
      <Icona aria-hidden="true" className="size-5" />
    </button>
  );
}
