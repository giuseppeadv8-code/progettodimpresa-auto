import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { ArrowRight } from "lucide-react";
import { EtichettaRibasso, PrezzoPrecedente } from "@/components/auto/Etichette";
import { RegistroInterventi } from "@/components/auto/RegistroInterventi";
import { copertina, nomeAuto, nomeBreve, prezzoRibassato } from "@/lib/auto/logica";
import { ETICHETTE, type Auto } from "@/lib/auto/types";
import { formatNumero, formatPrezzo } from "@/lib/format";
import { IconaWhatsapp } from "./IconaWhatsapp";

/**
 * Primo schermo della home (scelto da Giuseppe il 10/12: "Foto + righello").
 * - La copertina dell'auto in evidenza occupa il primo schermo; il titolo ci sta sopra, in basso a sinistra.
 * - Il bordo inferiore della foto è tagliato in diagonale e sale verso destra, come il tratto giallo della P
 *   (brand: "taglio di una sezione").
 * - Sotto il taglio, la fascia dell'auto: nome, dati, prezzo e il righello dei km a tutta larghezza.
 * - Le sfumature sopra la foto servono solo a leggere il testo: niente bagliori né vetro.
 * - Un solo momento animato: la foto si assesta, le parole salgono, il righello si traccia.
 *   Solo spostamenti, niente opacità: il testo è leggibile da subito anche col 4G.
 * Senza auto in evidenza o senza copertina, resta il titolo su nero.
 */
export function HeroHome({
  titolo,
  sottotitolo,
  aggiornataIl,
  evidenza,
  whatsappHref,
}: {
  titolo: string;
  sottotitolo: string;
  /** Data (gg/mm/aaaa) dell'ultimo aggiornamento della vetrina. */
  aggiornataIl: string | null;
  evidenza: Auto | null;
  whatsappHref: string | null;
}) {
  const foto = evidenza ? copertina(evidenza) : null;
  const conFoto = Boolean(evidenza && foto?.url);

  return (
    <section aria-labelledby="titolo-hero">
      <div
        className={`grid grid-cols-1 ${conFoto ? "lg:min-h-[min(86svh,56rem)] lg:grid-rows-[1fr_auto]" : "pt-10 sm:pt-16"}`}
      >
        {conFoto && evidenza && foto?.url && (
          <div className="taglio-sezione relative col-start-1 row-start-1 h-[min(72svh,32rem)] overflow-hidden bg-card sm:h-[min(78svh,42rem)] lg:row-end-3 lg:h-auto">
            <Link href={`/auto/${evidenza.slug}`} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
              <Image
                src={foto.url}
                alt={nomeAuto(evidenza)}
                fill
                priority
                sizes="100vw"
                quality={80}
                className="object-cover object-[62%_55%] motion-safe:animate-[assesta_1600ms_cubic-bezier(0.16,1,0.3,1)_both]"
              />
            </Link>
            {/* Sfumature solo per leggere il testo: dal basso sul telefono, da sinistra sul desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-bg/95 via-bg/45 via-45% to-transparent to-75% lg:from-bg/55 lg:via-transparent lg:via-30%"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-bg/95 via-bg/70 via-40% to-transparent to-75% lg:block"
            />
          </div>
        )}

        {/* Titolo: sulla foto, in basso a sinistra */}
        <div
          className={`contenitore pointer-events-none relative col-start-1 row-start-1 ${conFoto ? "self-end pb-12 sm:pb-16 lg:pb-8" : ""}`}
        >
          <Titolo testo={titolo} conFoto={conFoto} />
        </div>

        {/* Sottotitolo e azioni: sotto la foto sul telefono, sulla foto dal desktop */}
        <div
          className={`contenitore relative col-start-1 row-start-2 ${conFoto ? "pt-2 lg:pt-0 lg:pb-[calc(var(--taglio)+2rem)]" : "pt-5"}`}
        >
          <p className="max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted lg:text-text/85">{sottotitolo}</p>
          <div className="mt-7 flex flex-col items-stretch gap-3 xs:flex-row xs:items-center">
            <Link href="/auto" className="pulsante pulsante-primario group">
              Guarda le auto
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={2.25}
              />
            </Link>
            {whatsappHref ? (
              <a href={whatsappHref} target="_blank" rel="noopener" className="pulsante pulsante-secondario lg:bg-bg/60">
                <IconaWhatsapp className="size-[1.125rem]" />
                Scrivi su WhatsApp
              </a>
            ) : (
              <Link href="/contatti" className="pulsante pulsante-secondario lg:bg-bg/60">
                Contatti
              </Link>
            )}
          </div>
          {aggiornataIl && <p className="cifre mt-4 text-[0.8125rem] text-muted">Vetrina aggiornata il {aggiornataIl}</p>}
        </div>
      </div>

      {evidenza && <FasciaEvidenza auto={evidenza} />}
    </section>
  );
}

/** Una frase per riga (si va a capo solo dopo il punto), parole che salgono una alla volta. */
function Titolo({ testo, conFoto }: { testo: string; conFoto: boolean }) {
  const frasi = testo.split(/(?<=\.)\s+/).map((f) => f.split(" "));
  return (
    <h1
      id="titolo-hero"
      className={`max-w-[15ch] text-[clamp(2.375rem,6vw,4.75rem)] leading-[0.98] font-bold tracking-[-0.045em] text-balance ${conFoto ? "text-bianco" : ""}`}
    >
      {frasi.map((parole, f) => {
        const prima = frasi.slice(0, f).reduce((n, p) => n + p.length, 0);
        return (
          <Fragment key={f}>
            <span className="block">
              {parole.map((p, i) => (
                <Fragment key={`${p}-${i}`}>
                  <span
                    className="inline-block motion-safe:animate-[parola_650ms_cubic-bezier(0.16,1,0.3,1)_both]"
                    style={{ animationDelay: `${200 + (prima + i) * 45}ms` }}
                  >
                    {p}
                  </span>
                  {i < parole.length - 1 && " "}
                </Fragment>
              ))}
            </span>
            {f < frasi.length - 1 && " "}
          </Fragment>
        );
      })}
    </h1>
  );
}

/** Sotto il taglio: l'auto della foto con i suoi dati e il righello dei km a tutta larghezza. */
function FasciaEvidenza({ auto }: { auto: Auto }) {
  const href = `/auto/${auto.slug}`;
  const ribasso = prezzoRibassato(auto);
  const titoloId = "titolo-evidenza";

  return (
    <article aria-labelledby={titoloId} className="contenitore mt-12 pb-14 lg:mt-8 lg:pb-20">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,24rem)_1fr] lg:gap-16">
        <div>
          <p className="etichetta">In foto</p>
          <h2 id={titoloId} className="mt-2 text-2xl leading-tight font-bold tracking-[-0.02em]">
            <Link href={href} className="hover:text-accent-testo">
              {nomeBreve(auto)}
            </Link>
          </h2>
          {auto.versione && <p className="mt-0.5 truncate text-[0.9375rem] text-muted">{auto.versione}</p>}

          <dl className="cifre mt-4 grid grid-cols-3 border-y border-border">
            <div className="border-r border-border py-2.5 pr-3">
              <dt className="etichetta text-[0.6875rem]">Anno</dt>
              <dd className="mt-0.5 font-medium">{auto.immatricolazione_anno ?? "—"}</dd>
            </div>
            <div className="border-r border-border px-3 py-2.5">
              <dt className="etichetta text-[0.6875rem]">Km</dt>
              <dd className="mt-0.5 font-medium">{formatNumero(auto.km)}</dd>
            </div>
            <div className="py-2.5 pl-3">
              <dt className="etichetta text-[0.6875rem]">Motore</dt>
              <dd className="mt-0.5 truncate font-medium">
                {auto.alimentazione ? ETICHETTE.alimentazione[auto.alimentazione] : "—"}
              </dd>
            </div>
          </dl>

          <Link href={href} className="group mt-4 flex items-end justify-between gap-4">
            <span className="flex flex-col items-start gap-1">
              {ribasso && <EtichettaRibasso />}
              <span className="cifre text-[1.75rem] leading-none font-bold">{formatPrezzo(auto.prezzo)}</span>
              {ribasso && auto.prezzo_precedente != null && <PrezzoPrecedente centesimi={auto.prezzo_precedente} />}
            </span>
            <span className="inline-flex items-center gap-1 pb-0.5 text-sm font-bold">
              Vedi la scheda
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              />
            </span>
          </Link>
        </div>

        {/* Il righello dei km: il componente firma del sito, a tutta larghezza */}
        <div className="min-w-0 lg:self-end">
          <p className="etichetta mb-3">Registro degli interventi</p>
          <RegistroInterventi auto={auto} titoloId={titoloId} compatto soloRighello />
        </div>
      </div>
    </article>
  );
}
