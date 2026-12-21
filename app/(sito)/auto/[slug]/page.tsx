import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, ChevronRight, ExternalLink, FileCheck2, Phone, Wrench } from "lucide-react";
import { BarraFissa } from "@/components/auto/BarraFissa";
import { CardAuto } from "@/components/auto/CardAuto";
import { Danni, DatiInEvidenza } from "@/components/auto/DatiAuto";
import { BadgeStato, EtichettaRibasso, PrezzoPrecedente } from "@/components/auto/Etichette";
import { Galleria } from "@/components/auto/Galleria";
import { RegistroInterventi } from "@/components/auto/RegistroInterventi";
import { SchedaTecnica } from "@/components/auto/SchedaTecnica";
import { FormRichiesta } from "@/components/sito/FormRichiesta";
import { IconaWhatsapp } from "@/components/sito/IconaWhatsapp";
import { DaConfermare } from "@/components/sito/Segnaposto";
import { AZIENDA } from "@/lib/azienda";
import {
  autoSimili,
  copertina,
  fattoInEvidenza,
  fotoOrdinate,
  nomeAuto,
  nomeBreve,
  prezzoRibassato,
} from "@/lib/auto/logica";
import { autoPerSlug, autoPubbliche, parametriSchede } from "@/lib/auto/repository";
import { ETICHETTE, type Auto } from "@/lib/auto/types";
import { garanziaConfermata, modalitaSchedaPdf, numeroWhatsapp, telefono, urlAssoluto } from "@/lib/config";
import { formatData, formatKm, formatPrezzo } from "@/lib/format";
import { jsonLdAuto, serializzaJsonLd } from "@/lib/jsonld";
import { linkWhatsapp, messaggioWhatsappAuto } from "@/lib/whatsapp";

export async function generateStaticParams() {
  return parametriSchede();
}

export async function generateMetadata({ params }: PageProps<"/auto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = await autoPerSlug(slug);
  if (!a) return { title: "Auto non trovata" };

  const nome = nomeAuto(a);
  const fatti = [
    a.km != null ? formatKm(a.km) : null,
    a.immatricolazione_anno ? String(a.immatricolazione_anno) : null,
    a.alimentazione ? ETICHETTE.alimentazione[a.alimentazione] : null,
    fattoInEvidenza(a),
  ].filter(Boolean);
  const titolo =
    a.stato === "venduta" ? `${nome} (venduta)` : `${nome}, ${formatPrezzo(a.prezzo)}`;
  const descrizione = `${fatti.join(", ")}. ${
    a.danni.length ? `${a.danni.length} danni dichiarati` : "Nessun danno dichiarato"
  }. In vendita ad ${AZIENDA.citta} (${AZIENDA.provincia}).`;

  return {
    title: titolo,
    description: descrizione,
    alternates: { canonical: `/auto/${a.slug}` },
    openGraph: { title: titolo, description: descrizione, url: `/auto/${a.slug}`, type: "website" },
    twitter: { card: "summary_large_image", title: titolo, description: descrizione },
  };
}

export default function PaginaAuto(props: PageProps<"/auto/[slug]">) {
  return (
    <Suspense fallback={<SchedaInCaricamento />}>
      <SchedaAuto params={props.params} />
    </Suspense>
  );
}

function SchedaInCaricamento() {
  return (
    <div className="contenitore pt-8" aria-busy="true">
      <div className="aspect-[4/3] max-w-3xl rounded-lg bg-card" />
      <p className="mt-4 text-muted">Carico la scheda…</p>
    </div>
  );
}

async function SchedaAuto({ params }: { params: PageProps<"/auto/[slug]">["params"] }) {
  const { slug } = await params;
  const auto = await autoPerSlug(slug);
  if (!auto) notFound();

  const tutte = await autoPubbliche();
  const simili = autoSimili(auto, tutte, 3);
  const nome = nomeAuto(auto);
  const breve = nomeBreve(auto);
  const venduta = auto.stato === "venduta";
  const ribasso = !venduta && prezzoRibassato(auto);
  const foto = fotoOrdinate(auto);
  const link = urlAssoluto(`/auto/${auto.slug}`);
  const wa = numeroWhatsapp();
  const tel = telefono();
  const waHref = wa ? linkWhatsapp(wa, messaggioWhatsappAuto(auto, link)) : null;
  const mostraGaranzia = garanziaConfermata() && auto.garanzia_attiva;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializzaJsonLd(jsonLdAuto(auto)) }} />

      <div className={`contenitore pt-5 ${simili.length ? "pb-16" : "pb-28 lg:pb-16"}`}>
        <nav aria-label="Percorso" className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/auto" className="hover:text-text">
                Auto
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li aria-current="page" className="text-text">
              {breve}
            </li>
          </ol>
        </nav>

        <div className="mt-4 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Colonna principale */}
          <div className="min-w-0 lg:col-span-8">
            <Galleria foto={foto} nome={breve} carrozzeria={auto.carrozzeria} />

            {/* Su telefono il riquadro prezzo/contatti viene subito dopo la galleria */}
            <div id="riquadro-telefono" className="mt-6 lg:hidden">
              <Riquadro auto={auto} nome={nome} venduta={venduta} ribasso={ribasso} waHref={waHref} />
            </div>

            <section aria-labelledby="titolo-dati" className="mt-12">
              <h2 id="titolo-dati" className="text-2xl font-bold tracking-[-0.02em]">
                Dati principali
              </h2>
              <div className="mt-5">
                <DatiInEvidenza auto={auto} />
              </div>
            </section>

            {auto.descrizione && (
              <section aria-labelledby="titolo-descrizione" className="mt-12">
                <h2 id="titolo-descrizione" className="text-2xl font-bold tracking-[-0.02em]">
                  Com&apos;è questa auto
                </h2>
                <div className="mt-4 max-w-[68ch] space-y-4 text-[1.0625rem] leading-relaxed">
                  {auto.descrizione.split(/\n{2,}/).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </section>
            )}

            <section aria-labelledby="titolo-manutenzioni" id="manutenzioni" className="mt-12 scroll-mt-24">
              <h2 id="titolo-manutenzioni" className="text-2xl font-bold tracking-[-0.02em]">
                Manutenzioni e danni
              </h2>
              <p className="mt-2 max-w-[62ch] leading-relaxed text-muted">
                La radiografia dell&apos;auto: cosa è stato fatto, a quanti km e quando. Tocca un punto sul righello per
                vedere l&apos;intervento.
              </p>
              <div className="mt-6 rounded-lg border border-border bg-surface p-4 sm:p-6">
                <RegistroInterventi auto={auto} titoloId="titolo-manutenzioni" />
                {auto.manutenzioni.gomme.stato && (
                  <p className="mt-4 flex items-center gap-2 text-[0.9375rem]">
                    <Wrench aria-hidden="true" className="size-4 text-muted" />
                    Stato delle gomme:{" "}
                    <strong className="font-bold">{ETICHETTE.gomme[auto.manutenzioni.gomme.stato]}</strong>
                  </p>
                )}
              </div>

              <h3 className="mt-8 text-lg font-bold">Danni</h3>
              <p className="mt-1 mb-4 text-sm text-muted">Li scriviamo anche quando ci sono.</p>
              <Danni auto={auto} nome={breve} />
            </section>

            {auto.carfax_disponibile && auto.carfax_url && (
              <section aria-labelledby="titolo-carfax" className="mt-12">
                <h2 id="titolo-carfax" className="text-2xl font-bold tracking-[-0.02em]">
                  Report Carfax
                </h2>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-surface p-5">
                  <p className="flex items-start gap-3 leading-relaxed">
                    <FileCheck2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-ok" />
                    Per questa auto c&apos;è il report Carfax con la storia del veicolo.
                  </p>
                  <a href={auto.carfax_url} target="_blank" rel="noopener" className="pulsante pulsante-secondario">
                    Apri il report
                    <ExternalLink aria-hidden="true" className="size-4" />
                  </a>
                </div>
              </section>
            )}

            {mostraGaranzia && (
              <section aria-labelledby="titolo-garanzia" className="mt-12">
                <h2 id="titolo-garanzia" className="text-2xl font-bold tracking-[-0.02em]">
                  Garanzia
                </h2>
                <div className="mt-4 rounded-lg border border-border bg-surface p-5 leading-relaxed">
                  {auto.garanzia_durata && <p className="font-bold">{auto.garanzia_durata}</p>}
                  {auto.garanzia_copertura && <p className="mt-1 text-muted">{auto.garanzia_copertura}</p>}
                </div>
              </section>
            )}

            {!venduta && (
              <section aria-labelledby="titolo-richiesta" id="richiesta" className="mt-12 scroll-mt-24">
                <h2 id="titolo-richiesta" className="text-2xl font-bold tracking-[-0.02em]">
                  Chiedi informazioni su questa auto
                </h2>
                <p className="mt-2 max-w-[60ch] leading-relaxed text-muted">
                  Alessio ti richiama per dirti se è ancora disponibile, mandarti altre foto o fissare quando
                  vederla ad {AZIENDA.citta}.
                </p>
                <div className="mt-6 max-w-xl rounded-lg border border-border bg-surface p-5 sm:p-6">
                  <FormRichiesta
                    tipo="informazioni"
                    autoId={auto.id}
                    pulsante="Invia la richiesta"
                    messaggioIniziale={`Mi interessa la ${breve}.`}
                  />
                </div>
                <p className="mt-5 max-w-xl text-[0.9375rem] leading-relaxed text-muted">
                  Hai un&apos;auto da dare in permuta?{" "}
                  <Link href={`/valuta-la-tua-auto?auto=${auto.slug}`} className="font-medium text-text underline hover:text-accent-testo">
                    Valutala prima di venire
                  </Link>
                  : bastano i dati e quattro foto.
                </p>
              </section>
            )}
          </div>

          {/* Colonna laterale: prezzo e contatti sempre a portata (desktop) */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-24">
              <Riquadro auto={auto} nome={nome} venduta={venduta} ribasso={ribasso} waHref={waHref} />
              {tel && (
                <a href={tel.href} className="mt-3 flex items-center justify-center gap-2 text-sm text-muted hover:text-text">
                  <Phone aria-hidden="true" className="size-4" />
                  Oppure chiama il <span className="cifre text-text">{tel.mostrato}</span>
                </a>
              )}
            </div>
          </aside>
        </div>


      </div>

      {simili.length > 0 && (
        <div className="chiaro pb-24 lg:pb-0">
            <section aria-labelledby="titolo-simili" id="simili" className="contenitore scroll-mt-24 py-12 lg:py-16">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 id="titolo-simili" className="text-2xl font-bold tracking-[-0.02em]">
                  {venduta ? "Auto simili ancora in vendita" : "Potrebbero interessarti anche"}
                </h2>
                <Link href="/auto" className="inline-flex items-center gap-1.5 font-medium hover:text-accent-testo">
                  Tutte le auto
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {simili.map((a) => (
                  <li key={a.id}>
                    <CardAuto auto={a} />
                  </li>
                ))}
              </ul>
            </section>
        </div>
      )}

      {/* Barra fissa su telefono: prezzo + azione principale, solo quando il riquadro non si vede */}
      <BarraFissa idRiquadro="riquadro-telefono">
        <div className="contenitore flex items-center gap-3 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted">{breve}</p>
            <p className={`cifre text-lg leading-tight font-bold ${venduta ? "text-muted" : ""}`}>
              {venduta ? "Venduta" : formatPrezzo(auto.prezzo)}
            </p>
          </div>
          {venduta ? (
            <a href="#simili" className="pulsante pulsante-primario min-h-11 px-4">
              Auto simili
            </a>
          ) : (
            <>
              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener"
                  className="pulsante pulsante-secondario min-h-11 px-3"
                  aria-label="Scrivi su WhatsApp per questa auto"
                >
                  <IconaWhatsapp />
                </a>
              ) : (
                <span
                  className="inline-flex min-h-11 items-center rounded-md border border-dashed border-accent-testo/60 px-3 text-accent-testo"
                  role="img"
                  aria-label="WhatsApp: numero da inserire"
                  title="Numero WhatsApp da inserire"
                >
                  <IconaWhatsapp />
                </span>
              )}
              <a href="#richiesta" className="pulsante pulsante-primario min-h-11 px-4">
                Chiedi informazioni
              </a>
            </>
          )}
        </div>
      </BarraFissa>
    </>
  );
}

function Riquadro({
  auto,
  nome,
  venduta,
  ribasso,
  waHref,
}: {
  auto: Auto;
  nome: string;
  venduta: boolean;
  ribasso: boolean;
  waHref: string | null;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface p-5 sm:p-6">
      {(auto.stato !== "disponibile" || ribasso) && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <BadgeStato stato={auto.stato} />
          {ribasso && <EtichettaRibasso />}
        </div>
      )}
      <h1 className="text-[1.75rem] leading-[1.1] font-bold tracking-[-0.025em]">{nome}</h1>
      <p className="cifre mt-2 text-muted">
        {[
          auto.immatricolazione_anno,
          formatKm(auto.km),
          auto.alimentazione ? ETICHETTE.alimentazione[auto.alimentazione] : null,
          auto.cambio ? ETICHETTE.cambio[auto.cambio] : null,
        ]
          .filter(Boolean)
          .join(", ")}
      </p>

      {venduta ? (
        <div className="mt-5 border-t border-border pt-5">
          <p className="text-xl font-bold">Questa auto è stata venduta</p>
          {auto.venduta_il && <p className="mt-1 text-sm text-muted">il {formatData(auto.venduta_il)}</p>}
          <a href="#simili" className="pulsante pulsante-primario mt-5 w-full">
            Guarda le auto simili
          </a>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-border pt-5">
            <p className="cifre text-[2.25rem] leading-none font-bold tracking-[-0.02em] text-text">
              {formatPrezzo(auto.prezzo)}
            </p>
            {ribasso && auto.prezzo_precedente != null && <PrezzoPrecedente centesimi={auto.prezzo_precedente} />}
          </div>
          <div className="mt-6 grid gap-3">
            <a href="#richiesta" className="pulsante pulsante-primario w-full">
              Chiedi informazioni su questa auto
            </a>
            {waHref ? (
              <a href={waHref} target="_blank" rel="noopener" className="pulsante pulsante-secondario w-full">
                <IconaWhatsapp />
                Scrivi su WhatsApp
              </a>
            ) : (
              <p className="flex min-h-12 items-center justify-center gap-2 rounded-md border border-dashed border-accent-testo/60 px-3 text-sm">
                <IconaWhatsapp className="size-[1.125rem] text-accent-testo" />
                <DaConfermare>WhatsApp: numero da inserire</DaConfermare>
              </p>
            )}
            <SchedaTecnica slug={auto.slug} autoId={auto.id} modalita={modalitaSchedaPdf()} />
          </div>
        </>
      )}
      {copertina(auto)?.url == null ? (
        <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-muted">
          Le foto di questa auto non sono ancora caricate.
        </p>
      ) : copertina(auto)?.credito ? (
        <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-muted">
          Foto di esempio del modello, non di questa auto. Crediti sotto la galleria.
        </p>
      ) : null}
    </div>
  );
}
