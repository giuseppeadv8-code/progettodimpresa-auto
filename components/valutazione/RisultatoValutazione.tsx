"use client";

import { Phone } from "lucide-react";
import { useEffect, useRef } from "react";
import { IconaWhatsapp } from "@/components/sito/IconaWhatsapp";
import { formatNumero } from "@/lib/format";
import type { StimaMostrata } from "@/lib/valutazione/calcolo";
import { linkWhatsapp, messaggioWhatsappValutazione } from "@/lib/whatsapp";

const euro = (centesimi: number) => formatNumero(Math.round(centesimi / 100));

/**
 * Esito della valutazione. La cifra è l'unico giallo della schermata e si chiama sempre
 * "stima indicativa": la proposta arriva solo dopo aver visto l'auto (regola: nessun dato inventato).
 */
export function RisultatoValutazione({
  stima,
  motivi,
  nomeAuto,
  whatsapp,
  telefono,
}: {
  stima: StimaMostrata | null;
  motivi: string[];
  nomeAuto: string;
  whatsapp: string | null;
  telefono: { mostrato: string; href: string } | null;
}) {
  const titolo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titolo.current?.focus();
    titolo.current?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <section aria-labelledby="esito-valutazione" className="rounded-lg border border-border bg-surface">
      <div className="p-5 sm:p-8">
        {stima ? (
          <>
            <h2 id="esito-valutazione" ref={titolo} tabIndex={-1} className="text-2xl font-bold tracking-[-0.02em] outline-none">
              Stima indicativa{nomeAuto ? ` per la tua ${nomeAuto}` : ""}
            </h2>
            <p className="cifre mt-5 text-[clamp(2.25rem,8vw,3.5rem)] leading-none font-bold tracking-[-0.03em] text-accent-testo">
              {stima.tipo === "intervallo" ? (
                <>
                  {euro(stima.min)}
                  <span className="mx-2 text-muted" aria-hidden="true">–</span>
                  <span className="sr-only"> a </span>
                  {euro(stima.max)} €
                </>
              ) : (
                <>
                  <span className="mr-2 text-[0.5em] font-medium text-muted">da</span>
                  {euro(stima.min)} €
                </>
              )}
            </p>
            <p className="mt-3 max-w-[56ch] text-[0.9375rem] leading-relaxed text-muted">
              È una stima fatta a distanza su dati e foto, volutamente prudente. Non è ancora un&apos;offerta: la
              cifra vera la decidiamo dopo aver visto l&apos;auto, e può essere anche più alta.
            </p>

            {motivi.length > 0 && (
              <div className="mt-7">
                <h3 className="text-[0.9375rem] font-bold">Cosa ha pesato</h3>
                <ul className="mt-2 divide-y divide-border border-y border-border">
                  {motivi.map((m) => (
                    <li key={m} className="py-3 text-[0.9375rem] leading-relaxed">
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <>
            <h2 id="esito-valutazione" ref={titolo} tabIndex={-1} className="text-2xl font-bold tracking-[-0.02em] outline-none">
              Abbiamo ricevuto dati e foto
            </h2>
            <p className="mt-3 max-w-[56ch] text-[1.0625rem] leading-relaxed">
              Per questa auto preferiamo non darti una cifra automatica: la guarda direttamente Alessio e ti
              richiama con la valutazione.
            </p>
          </>
        )}

        <div className="mt-8 rounded-md border border-border bg-bg p-4 sm:p-5">
          <p className="font-bold">Cosa succede adesso</p>
          <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted">
            Alessio ti chiama al numero che hai lasciato per fissare quando vedere l&apos;auto ad Alcamo e farti
            la proposta. Se hai fretta, scrivigli tu.
          </p>
          {(whatsapp || telefono) && (
            <div className="mt-4 grid gap-2.5 sm:flex sm:flex-wrap">
              {whatsapp && (
                <a
                  href={linkWhatsapp(whatsapp, messaggioWhatsappValutazione(nomeAuto || "auto"))}
                  target="_blank"
                  rel="noopener"
                  className="pulsante pulsante-secondario"
                >
                  <IconaWhatsapp className="size-4" />
                  Scrivi su WhatsApp
                </a>
              )}
              {telefono && (
                <a href={telefono.href} className="pulsante pulsante-secondario">
                  <Phone aria-hidden="true" className="size-4" />
                  <span className="cifre">{telefono.mostrato}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
