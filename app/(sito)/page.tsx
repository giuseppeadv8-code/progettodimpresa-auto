import Link from "next/link";
import { ArrowRight, ChevronDown, FileCheck2, Phone, ScanSearch, Wrench, type LucideIcon } from "lucide-react";
import { CardAuto } from "@/components/auto/CardAuto";
import { HeroHome } from "@/components/sito/HeroHome";
import { RegistroInterventi } from "@/components/auto/RegistroInterventi";
import { Silhouette } from "@/components/auto/Silhouette";
import { IconaWhatsapp } from "@/components/sito/IconaWhatsapp";
import { BloccoSegnaposto } from "@/components/sito/Segnaposto";
import { AZIENDA } from "@/lib/azienda";
import { tutteLeScelte } from "@/lib/auto/filtri";
import { logoMarca } from "@/lib/auto/loghi";
import { nomeAuto, nomeBreve, registroInterventi } from "@/lib/auto/logica";
import { autoPubbliche } from "@/lib/auto/repository";
import type { Carrozzeria } from "@/lib/auto/types";
import { numeroWhatsapp, telefono, urlAssoluto } from "@/lib/config";
import { formatData, formatKm } from "@/lib/format";
import { jsonLdAutoDealer, serializzaJsonLd } from "@/lib/jsonld";
import { linkWhatsapp, messaggioWhatsappGenerico } from "@/lib/whatsapp";

export default async function Home() {
  const tutte = await autoPubbliche();
  const inVendita = tutte.filter((a) => a.stato !== "venduta");
  const scelte = tutteLeScelte(inVendita);

  const evidenza =
    inVendita.find((a) => a.in_evidenza && a.stato === "disponibile") ?? inVendita[0] ?? null;
  // Esempio per la fascia "tanti km": l'auto con più km e almeno 3 interventi documentati.
  const esempio =
    [...inVendita]
      .filter((a) => a.id !== evidenza?.id && registroInterventi(a).length >= 3)
      .sort((a, b) => (b.km ?? 0) - (a.km ?? 0))[0] ?? null;
  const ultime = inVendita.slice(0, 6);
  const wa = numeroWhatsapp();
  const ultimaModifica = inVendita.map((a) => a.aggiornata_il).sort().at(-1);
  const aggiornataIl = ultimaModifica ? formatData(ultimaModifica) : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializzaJsonLd(jsonLdAutoDealer()) }}
      />

      {/* Primo schermo: chi siamo e a chi vendiamo, l'auto in evidenza (Giuseppe, 30/11: niente città nel titolo, niente striscia delle marche) */}
      <HeroHome
        titolo="Ogni intervento con km e data. Ogni danno dichiarato."
        sottotitolo={`Siamo ${AZIENDA.ragioneSociale}: auto usate per chi cerca un'auto affidabile in Sicilia, dalla prima auto di un neopatentato alla station wagon di famiglia.`}
        aggiornataIl={aggiornataIl}
        evidenza={evidenza}
        whatsappHref={wa ? linkWhatsapp(wa, messaggioWhatsappGenerico(urlAssoluto("/"))) : null}
      />

      {/* Scegli da dove partire: tutte le carrozzerie e le marche, anche a 0 auto (Giuseppe, 11/12: chi guarda capisce subito cosa si trova) */}
      <section aria-labelledby="titolo-scegli" className="chiaro">
        <div className="contenitore py-16 lg:py-20">
          <h2 id="titolo-scegli" className="text-[clamp(1.5rem,3.6vw,2.25rem)] font-bold tracking-[-0.025em]">
            Scegli da dove partire
          </h2>

          <p className="etichetta mt-8">Per carrozzeria</p>
          <ul className="mt-3 grid grid-cols-2 overflow-hidden rounded-lg border-t border-l border-border sm:grid-cols-4">
            {scelte.carrozzerie.map((c) => (
              <li key={c.valore} className="border-r border-b border-border">
                <Link
                  href={`/auto?carrozzeria=${c.valore}`}
                  className="group flex h-full flex-col justify-between gap-3 bg-surface p-4 transition-colors duration-150 hover:bg-card"
                >
                  <Silhouette
                    carrozzeria={c.valore as Carrozzeria}
                    className="w-full max-w-36 text-muted transition-colors duration-150 group-hover:text-text"
                  />
                  <Voce etichetta={c.etichetta} conteggio={c.conteggio} />
                </Link>
              </li>
            ))}
          </ul>

          <p className="etichetta mt-10">Per marca</p>
          {/* Una sola griglia: le marche oltre le prime 12 compaiono quando si apre "Mostra tutte" (senza JavaScript) */}
          <div className="group/marche">
            <ul className="mt-3 grid grid-cols-3 overflow-hidden rounded-lg border-t border-l border-border sm:grid-cols-4 lg:grid-cols-6">
              {scelte.marche.map((m, i) => (
                <TesseraMarca key={m.valore} {...m} nascosta={i >= MARCHE_VISIBILI} />
              ))}
            </ul>
            {scelte.marche.length > MARCHE_VISIBILI && (
              <details>
                <summary className="mt-4 inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-medium hover:text-accent-testo [&::-webkit-details-marker]:hidden">
                  <span className="group-has-[details[open]]/marche:hidden">Mostra tutte le {scelte.marche.length} marche</span>
                  <span className="hidden group-has-[details[open]]/marche:inline">Mostra meno marche</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 group-has-[details[open]]/marche:rotate-180"
                  />
                </summary>
              </details>
            )}
          </div>
        </div>
      </section>

      {/* Ultime aggiornate */}
      <section aria-labelledby="titolo-ultime" className="chiaro">
        <div className="contenitore border-t border-border py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="titolo-ultime" className="text-[clamp(1.5rem,3.6vw,2.25rem)] font-bold tracking-[-0.025em]">
              Appena arrivate o aggiornate
            </h2>
            <Link href="/auto" className="inline-flex items-center gap-1.5 font-medium hover:text-accent-testo">
              Tutte le auto
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ultime.map((a) => (
              <li key={a.id}>
                <CardAuto auto={a} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Il messaggio di fondo, con i fatti di un'auto */}
      {esempio && (
        <section aria-labelledby="titolo-km" className="bg-bg">
          <div className="contenitore grid gap-10 py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
            <div className="lg:col-span-5">
              <h2 id="titolo-km" className="text-[clamp(1.75rem,4.4vw,2.75rem)] leading-[1.05] font-bold tracking-[-0.03em]">
                Tanti km non vogliono dire auto finita
              </h2>
              <div className="mt-6 max-w-[52ch] space-y-4 text-[1.0625rem] leading-relaxed text-muted">
                <p>
                  Il contachilometri dice quanta strada ha fatto un&apos;auto, non come l&apos;ha fatta. Un&apos;auto con tanti km ma con i tagliandi regolari e la distribuzione cambiata in tempo ha
                  ancora tanta strada davanti. Una con pochi km e nessun intervento documentato è una scommessa.
                </p>
                <p>
                  Per questo su ogni scheda trovi cosa è stato fatto, a quanti km e quando. Qui accanto, il
                  registro della {nomeBreve(esempio)}.
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-border bg-surface p-5 sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 id="titolo-registro-esempio" className="text-lg font-bold">
                  <Link href={`/auto/${esempio.slug}`} className="hover:text-accent-testo">
                    {nomeAuto(esempio)}
                  </Link>
                </h3>
                <p className="cifre text-sm text-muted">{formatKm(esempio.km)} oggi</p>
              </div>
              <div className="mt-5">
                <RegistroInterventi auto={esempio} titoloId="titolo-registro-esempio" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Valutazione dell'auto del cliente: vendita o permuta */}
      <section aria-labelledby="titolo-valuta" className="border-t border-border bg-surface">
        <div className="contenitore grid gap-6 py-14 lg:grid-cols-12 lg:items-end lg:gap-12 lg:py-20">
          <div className="lg:col-span-7">
            <h2 id="titolo-valuta" className="text-[clamp(1.5rem,3.6vw,2.25rem)] leading-[1.1] font-bold tracking-[-0.025em]">
              Hai un&apos;auto da vendere o da dare in permuta?
            </h2>
            <p className="mt-4 max-w-[56ch] text-[1.0625rem] leading-relaxed text-muted">
              Inserisci i dati e quattro foto: vedi subito una stima indicativa. Poi Alessio la guarda dal vivo e ti
              fa la proposta.
            </p>
          </div>
          <div className="lg:col-span-5 lg:justify-self-end">
            <Link href="/valuta-la-tua-auto" className="pulsante pulsante-secondario w-full sm:w-auto">
              Valuta la tua auto
            </Link>
          </div>
        </div>
      </section>

      {/* Perché comprare qui */}
      <div className="chiaro">
      <section aria-labelledby="titolo-scheda" className="contenitore py-16 lg:py-24">
        <h2 id="titolo-scheda" className="max-w-[22ch] text-[clamp(1.5rem,3.6vw,2.25rem)] font-bold tracking-[-0.025em]">
          Cosa trovi su ogni scheda, prima di metterti in viaggio
        </h2>
        <ul className="mt-10 grid gap-4 md:grid-cols-3 lg:gap-5">
          {PUNTI.map((p) => {
            const href =
              p.esempio === "vetrina" || !esempio
                ? "/auto"
                : `/auto/${esempio.slug}${p.esempio === "manutenzioni" ? "#manutenzioni" : ""}`;
            return (
              <li key={p.titolo}>
                <CardPunto {...p} href={href} />
              </li>
            );
          })}
        </ul>
      </section>

      {/* Recensioni Google: niente recensioni finte */}
      <section aria-labelledby="titolo-recensioni" className="contenitore pb-16 lg:pb-24">
        <h2 id="titolo-recensioni" className="text-[clamp(1.5rem,3.6vw,2.25rem)] font-bold tracking-[-0.025em]">
          Chi ha già comprato da Alessio
        </h2>
        <div className="mt-6">
          <BloccoSegnaposto titolo="recensioni Google">
            Qui compariranno le recensioni del profilo Google Business di {AZIENDA.ragioneSociale}, quando sarà
            collegato. Non pubblichiamo recensioni scritte da noi.
          </BloccoSegnaposto>
        </div>
      </section>
      </div>

      <Contatti />
    </>
  );
}

/** Prime marche visibili in home: le altre si aprono con "Mostra tutte le marche". */
const MARCHE_VISIBILI = 12;

/** Nome e numero di auto in vendita; a 0 il numero resta, così si capisce che la scelta esiste ma ora è vuota. */
function Voce({ etichetta, conteggio, impilata = false }: { etichetta: string; conteggio: number; impilata?: boolean }) {
  return (
    <span
      className={`flex justify-between gap-x-2 ${impilata ? "flex-col items-start sm:flex-row sm:items-baseline" : "items-baseline"}`}
    >
      <span className={`min-w-0 font-bold break-words ${impilata ? "text-[0.9375rem] sm:text-base" : ""}`}>{etichetta}</span>
      <span className="cifre text-sm text-muted">
        {conteggio}
        <span className="sr-only"> auto</span>
      </span>
    </span>
  );
}

function TesseraMarca({
  valore,
  etichetta,
  conteggio,
  nascosta,
}: {
  valore: string;
  etichetta: string;
  conteggio: number;
  /** Oltre le prime 12: si vede solo con "Mostra tutte le marche" aperto. */
  nascosta: boolean;
}) {
  const logo = logoMarca(valore);
  return (
    <li className={`border-r border-b border-border ${nascosta ? "hidden group-has-[details[open]]/marche:block" : ""}`}>
      <Link
        href={`/auto?marca=${encodeURIComponent(valore)}`}
        className="group flex h-full flex-col justify-between gap-3 bg-surface p-3 transition-colors duration-150 hover:bg-card sm:p-4"
      >
        {/* Logo sopra il nome, come le sagome delle carrozzerie. Spazio fisso anche quando il logo manca */}
        <span className="flex h-7 items-center sm:h-8">
          {logo && (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-7 fill-current text-muted transition-colors duration-150 group-hover:text-text sm:size-8"
            >
              <path d={logo} />
            </svg>
          )}
        </span>
        <Voce etichetta={etichetta} conteggio={conteggio} impilata />
      </Link>
    </li>
  );
}

/** Card della sezione "Cosa trovi su ogni scheda": tutta cliccabile, porta a un esempio vero. */
function CardPunto({
  titolo,
  testo,
  Icona,
  href,
}: {
  titolo: string;
  testo: string;
  Icona: LucideIcon;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-lg border border-border bg-surface p-5 transition-colors duration-200 ease-out hover:border-border-strong focus-visible:border-border-strong sm:p-6"
    >
      <span className="flex items-center gap-2.5">
        <Icona aria-hidden="true" className="size-[1.125rem] shrink-0 text-muted" strokeWidth={1.5} />
        <span className="text-lg leading-snug font-bold">{titolo}</span>
      </span>
      <span className="mt-2 block flex-1 text-[0.9375rem] leading-relaxed text-muted">{testo}</span>
      <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold">
        Guarda un esempio
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1 group-focus-visible:translate-x-1"
        />
      </span>
    </Link>
  );
}

const PUNTI: {
  titolo: string;
  testo: string;
  Icona: LucideIcon;
  esempio: "manutenzioni" | "vetrina";
}[] = [
  {
    Icona: Wrench,
    esempio: "manutenzioni",
    titolo: "Manutenzioni con km e data",
    testo:
      "Tagliando, distribuzione, gomme, olio e i lavori fatti prima della vendita. Se un dato non c'è, la scheda non lo inventa.",
  },
  {
    Icona: ScanSearch,
    esempio: "manutenzioni",
    titolo: "Danni dichiarati",
    testo:
      "Un segno di grandine o un graffio si scrive, con la sua foto e se è stato riparato. Se non ci sono danni, la scheda lo dice.",
  },
  {
    Icona: FileCheck2,
    esempio: "vetrina",
    titolo: "Report Carfax, dove c'è",
    testo:
      "Su alcune auto trovi il report Carfax con la storia del veicolo. Lo segnaliamo solo sulle auto che ce l'hanno davvero.",
  },
];

function Contatti() {
  const wa = numeroWhatsapp();
  const tel = telefono();
  return (
    <section aria-labelledby="titolo-contatti">
      <div className="contenitore grid gap-8 py-16 lg:grid-cols-12 lg:items-end lg:py-20">
        <div className="lg:col-span-6">
          <h2 id="titolo-contatti" className="text-[clamp(1.75rem,4.4vw,2.75rem)] leading-[1.05] font-bold tracking-[-0.03em]">
            Prima di partire, scrivi ad Alessio
          </h2>
          <p className="mt-4 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted">
            Anche se arrivi da Palermo o Catania: ti dice se l&apos;auto è ancora disponibile e ti manda altre foto
            o video se servono. Poi la vedi dal vivo in {AZIENDA.indirizzo.via}, {AZIENDA.citta}.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:col-span-6 lg:justify-end [&>*]:whitespace-nowrap">
          {wa && (
            <a
              href={linkWhatsapp(wa, messaggioWhatsappGenerico(urlAssoluto("/")))}
              target="_blank"
              rel="noopener"
              className="pulsante pulsante-secondario"
            >
              <IconaWhatsapp />
              Scrivi su WhatsApp
            </a>
          )}
          {tel && (
            <a href={tel.href} className="pulsante pulsante-secondario">
              <Phone aria-hidden="true" className="size-[1.125rem]" />
              Chiama
            </a>
          )}
          <Link href="/contatti" className="pulsante pulsante-secondario">
            Contatti e indirizzo
          </Link>
        </div>
      </div>
    </section>
  );
}
