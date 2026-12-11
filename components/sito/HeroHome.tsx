import Link from "next/link";
import { Fragment } from "react";
import { ArrowRight } from "lucide-react";
import { EtichettaRibasso, PrezzoPrecedente } from "@/components/auto/Etichette";
import { RegistroInterventi } from "@/components/auto/RegistroInterventi";
import { nomeBreve, prezzoRibassato } from "@/lib/auto/logica";
import { ETICHETTE, type Auto } from "@/lib/auto/types";
import { formatNumero, formatPrezzo } from "@/lib/format";
import { HeroScrub } from "@/components/ui/hero-scrub";
import { IconaWhatsapp } from "./IconaWhatsapp";

/**
 * Primo schermo della home (cambiato da Giuseppe l'11/12: hero a scorrimento con una foto fissa).
 * - La foto della hero non è un'auto in vendita: è una foto di sfondo fissa (public/hero/).
 *   Scorrendo si allarga a tutto schermo e compare il titolo (components/ui/hero-scrub.tsx).
 * - Il palco scende con il taglio diagonale della P e lascia il posto alla fascia dell'auto in evidenza,
 *   che resta l'unico punto della hero con un'auto vera: nome, dati, prezzo e righello dei km.
 * - Sul telefono sottotitolo e pulsanti stanno sotto la foto; dal desktop sopra la foto, accanto al titolo.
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
  return (
    <>
      <HeroScrub src="/hero/berlina-nera.webp" parolaSopra="Auto usate" parolaSotto="Controllate" titoloId="titolo-hero">
        <Titolo testo={titolo} />
        <div className="hidden lg:block">
          <Azioni sottotitolo={sottotitolo} aggiornataIl={aggiornataIl} whatsappHref={whatsappHref} />
        </div>
      </HeroScrub>

      <div className="contenitore pt-6 lg:hidden">
        <Azioni sottotitolo={sottotitolo} aggiornataIl={aggiornataIl} whatsappHref={whatsappHref} />
      </div>

      {evidenza && <FasciaEvidenza auto={evidenza} />}
    </>
  );
}

/** Una frase per riga: si va a capo solo dopo il punto. */
function Titolo({ testo }: { testo: string }) {
  const frasi = testo.split(/(?<=\.)\s+/);
  return (
    <h1
      id="titolo-hero"
      className="max-w-[15ch] text-[clamp(2.375rem,6vw,4.75rem)] leading-[0.98] font-bold tracking-[-0.045em] text-balance text-bianco"
    >
      {frasi.map((f, i) => (
        <Fragment key={i}>
          <span className="block">{f}</span>
          {i < frasi.length - 1 && " "}
        </Fragment>
      ))}
    </h1>
  );
}

function Azioni({
  sottotitolo,
  aggiornataIl,
  whatsappHref,
}: {
  sottotitolo: string;
  aggiornataIl: string | null;
  whatsappHref: string | null;
}) {
  return (
    <div className="lg:mt-5">
      <p className="max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted lg:text-bianco/85">{sottotitolo}</p>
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
  );
}

/** Sotto il taglio: l'auto in evidenza con i suoi dati e il righello dei km a tutta larghezza. */
function FasciaEvidenza({ auto }: { auto: Auto }) {
  const href = `/auto/${auto.slug}`;
  const ribasso = prezzoRibassato(auto);
  const titoloId = "titolo-evidenza";

  return (
    <article aria-labelledby={titoloId} className="contenitore mt-12 pb-14 lg:mt-10 lg:pb-20">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,24rem)_1fr] lg:gap-16">
        <div>
          <p className="etichetta">In evidenza</p>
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
