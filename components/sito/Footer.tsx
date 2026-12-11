import Image from "next/image";
import Link from "next/link";
import { inModalitaProva } from "@/lib/auto/repository";
import logoCompleto from "@/public/brand/logo-completo.png";
import { AZIENDA } from "@/lib/azienda";
import { numeroWhatsapp, telefono, urlAssoluto } from "@/lib/config";
import { linkWhatsapp, messaggioWhatsappGenerico } from "@/lib/whatsapp";
import { DaConfermare } from "./Segnaposto";

export function Footer() {
  const tel = telefono();
  const wa = numeroWhatsapp();
  return (
    <footer className="border-t border-border bg-surface">
      <div className="contenitore grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-[0.9375rem] font-bold">{AZIENDA.ragioneSociale}</p>
          <address className="mt-3 space-y-1.5 text-sm not-italic leading-relaxed text-muted">
            <span className="block">
              {AZIENDA.indirizzo.confermato && AZIENDA.indirizzo.via ? (
                AZIENDA.indirizzo.via
              ) : (
                <DaConfermare>Indirizzo da confermare</DaConfermare>
              )}
            </span>
            <span className="block">
              {AZIENDA.cap} {AZIENDA.citta} ({AZIENDA.provincia})
            </span>
            {AZIENDA.orari.confermato && <span className="block">{AZIENDA.orari.breve}</span>}
            <span className="block">
              P.IVA{" "}
              {AZIENDA.partitaIva.confermato && AZIENDA.partitaIva.valore ? (
                AZIENDA.partitaIva.valore
              ) : (
                <DaConfermare>da inserire</DaConfermare>
              )}
            </span>
          </address>
        </div>

        <div>
          <p className="etichetta">Contatti</p>
          <ul className="mt-3 space-y-2 text-[0.9375rem]">
            <li>
              {tel ? (
                <a href={tel.href} className="cifre hover:text-accent-testo">
                  {tel.mostrato}
                </a>
              ) : (
                <DaConfermare>Telefono da inserire</DaConfermare>
              )}
            </li>
            <li>
              {wa ? (
                <a
                  href={linkWhatsapp(wa, messaggioWhatsappGenerico(urlAssoluto("/")))}
                  className="hover:text-accent-testo"
                  target="_blank"
                  rel="noopener"
                >
                  WhatsApp
                </a>
              ) : (
                <DaConfermare>WhatsApp da inserire</DaConfermare>
              )}
            </li>
            <li>
              <Link href="/contatti" className="hover:text-accent-testo">
                Come arrivare ad {AZIENDA.citta}
              </Link>
            </li>
          </ul>
        </div>

        <nav aria-label="Pagine del sito">
          <p className="etichetta">Sito</p>
          <ul className="mt-3 space-y-2 text-[0.9375rem]">
            <li>
              <Link href="/auto" className="hover:text-accent-testo">
                Tutte le auto
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-accent-testo">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/cookie" className="hover:text-accent-testo">
                Cookie
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      {/* In fondo il logo completo (ritaglio trasparente del PNG ufficiale del 30/11, senza ridisegnarlo) */}
      <div className="contenitore pb-8">
        <Image
          src={logoCompleto}
          alt={`Logo ${AZIENDA.titolo}`}
          sizes="(min-width: 640px) 200px, 160px"
          className="h-auto w-40 sm:w-[12.5rem]"
        />
        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-border pt-4 text-xs text-muted">
          <div className="max-w-[60ch] space-y-1">
            <p>© {AZIENDA.ragioneSociale}</p>
            {/* I loghi delle case in home sono uso descrittivo: niente legame ufficiale (Giuseppe, 11/12/2026) */}
            <p>
              I marchi e i loghi delle case automobilistiche appartengono ai rispettivi proprietari.{" "}
              {AZIENDA.ragioneSociale} non è concessionario ufficiale.
            </p>
          </div>
          <p className="flex gap-5">
            {inModalitaProva() && (
              <Link href="/crediti-foto" className="hover:text-text">
                Crediti foto
              </Link>
            )}
            <Link href="/admin" className="hover:text-text">
              Area riservata
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
