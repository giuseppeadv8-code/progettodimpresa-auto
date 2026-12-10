import type { Metadata } from "next";
import Image from "next/image";
import { MapPin, Phone } from "lucide-react";
import mappaAlcamo from "@/public/mappa-alcamo.png";
import { FormRichiesta } from "@/components/sito/FormRichiesta";
import { IconaWhatsapp } from "@/components/sito/IconaWhatsapp";
import { DaConfermare } from "@/components/sito/Segnaposto";
import { AZIENDA } from "@/lib/azienda";
import { numeroWhatsapp, telefono, urlAssoluto } from "@/lib/config";
import { linkWhatsapp, messaggioWhatsappGenerico } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: `Contatti e indirizzo ad ${AZIENDA.citta}`,
  description: `Telefono, WhatsApp e indirizzo di ${AZIENDA.ragioneSociale} ad ${AZIENDA.citta} (TP).`,
  alternates: { canonical: "/contatti" },
};

export default function PaginaContatti() {
  const tel = telefono();
  const wa = numeroWhatsapp();
  const { lat, lng } = AZIENDA.mappa;
  const indicazioni = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${AZIENDA.indirizzo.via}, ${AZIENDA.cap} ${AZIENDA.citta} ${AZIENDA.provincia}`,
  )}`;

  return (
    <div className="contenitore pt-8 sm:pt-12">
      <h1 className="text-[clamp(2rem,5vw,3rem)] leading-[1.05] font-bold tracking-[-0.03em]">
        Contatti
      </h1>
      <p className="mt-3 max-w-[56ch] text-[1.0625rem] leading-relaxed text-muted">
        Prima di venire ad {AZIENDA.citta} scrivi o chiama: ti diciamo se l&apos;auto è ancora disponibile e
        fissiamo quando vederla.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <ul className="divide-y divide-border border-y border-border">
            <li className="flex items-start gap-4 py-5">
              <Phone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted" />
              <div>
                <p className="etichetta">Telefono</p>
                {tel ? (
                  <a href={tel.href} className="cifre mt-1 block text-lg font-bold hover:text-accent-testo">
                    {tel.mostrato}
                  </a>
                ) : (
                  <p className="mt-1.5">
                    <DaConfermare>Numero da inserire</DaConfermare>
                  </p>
                )}
              </div>
            </li>
            <li className="flex items-start gap-4 py-5">
              <IconaWhatsapp className="mt-0.5 size-5 shrink-0 text-muted" />
              <div>
                <p className="etichetta">WhatsApp</p>
                {wa ? (
                  <a
                    href={linkWhatsapp(wa, messaggioWhatsappGenerico(urlAssoluto("/contatti")))}
                    target="_blank"
                    rel="noopener"
                    className="mt-1 block text-lg font-bold hover:text-accent-testo"
                  >
                    Scrivi ad Alessio
                  </a>
                ) : (
                  <p className="mt-1.5">
                    <DaConfermare>Numero WhatsApp da inserire</DaConfermare>
                  </p>
                )}
              </div>
            </li>
            <li className="flex items-start gap-4 py-5">
              <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted" />
              <div>
                <p className="etichetta">Dove siamo</p>
                <address className="mt-1 not-italic">
                  <span className="block text-lg font-bold">{AZIENDA.ragioneSociale}</span>
                  <span className="mt-1 block">
                    {AZIENDA.indirizzo.confermato && AZIENDA.indirizzo.via ? (
                      AZIENDA.indirizzo.via
                    ) : (
                      <DaConfermare>Indirizzo esatto da confermare</DaConfermare>
                    )}
                  </span>
                  <span className="mt-1 block text-muted">
                    {AZIENDA.cap} {AZIENDA.citta} ({AZIENDA.provincia})
                  </span>
                </address>
                <p className="mt-3 text-sm">
                  <span className="text-muted">Orari: </span>
                  {AZIENDA.orari.confermato && AZIENDA.orari.testo ? (
                    AZIENDA.orari.testo
                  ) : (
                    <DaConfermare>da confermare</DaConfermare>
                  )}
                </p>
              </div>
            </li>
          </ul>

          <div className="mt-8 overflow-hidden rounded-lg border border-border">
            {/* Mappa statica servita dal sito (tessere OpenStreetMap composte una volta): niente iframe di terzi */}
            <a
              href={indicazioni}
              target="_blank"
              rel="noopener"
              className="relative block aspect-[4/3] bg-card"
              aria-label={`Indicazioni stradali per ${AZIENDA.indirizzo.via}, ${AZIENDA.citta} su Google Maps`}
            >
              <Image
                src={mappaAlcamo}
                alt={`Mappa del centro di ${AZIENDA.citta}`}
                fill
                sizes="(min-width: 1024px) 480px, 100vw"
                className="object-cover grayscale-[0.35]"
              />
              <MapPin
                aria-hidden="true"
                className="absolute size-9 -translate-x-1/2 -translate-y-full fill-accent text-bg"
                style={{ left: "50%", top: "50.1%" }}
                strokeWidth={1.5}
              />
            </a>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-2 text-xs text-muted">
              <span>
                Il segnaposto indica Viale Italia; per arrivare al civico usa le indicazioni. Mappa ©{" "}
                <a
                  href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`}
                  target="_blank"
                  rel="noopener"
                  className="underline hover:text-text"
                >
                  OpenStreetMap
                </a>
              </span>
              <a href={indicazioni} target="_blank" rel="noopener" className="font-medium text-text underline hover:text-accent-testo">
                Indicazioni stradali
              </a>
            </div>
          </div>
        </div>

        <section aria-labelledby="titolo-form" className="lg:col-span-7">
          <div className="rounded-lg border border-border bg-surface p-5 sm:p-8">
            <h2 id="titolo-form" className="text-2xl font-bold tracking-[-0.02em]">
              Lascia i tuoi dati, Alessio ti richiama
            </h2>
            <p className="mt-2 mb-6 text-muted">
              Se cerchi un&apos;auto che non vedi sul sito, scrivilo nel messaggio.
            </p>
            <FormRichiesta tipo="contatto" pulsante="Invia" />
          </div>
        </section>
      </div>
    </div>
  );
}
