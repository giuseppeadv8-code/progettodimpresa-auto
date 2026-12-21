import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Phone } from "lucide-react";
import { AccessoNegato, IntestazioneAdmin } from "@/components/admin/Guscio";
import { IconaWhatsapp } from "@/components/sito/IconaWhatsapp";
import { accessoCorrente, descriviProvenienza, elencoLead } from "@/lib/admin/dati";
import { formatDataOra } from "@/lib/format";

export const metadata: Metadata = { title: "Contatti ricevuti" };

const TIPO: Record<string, string> = {
  informazioni: "Informazioni su un'auto",
  scheda_tecnica: "Scheda tecnica",
  contatto: "Contatto generico",
  valutazione: "Valutazione della sua auto",
};

const INVIO: Record<string, { testo: string; classe: string }> = {
  inviato: { testo: "Nell'app TAC", classe: "text-ok" },
  in_attesa: { testo: "Invio all'app TAC in attesa", classe: "text-muted" },
  errore: { testo: "Invio all'app TAC non riuscito, si riprova", classe: "text-error" },
  disattivato: { testo: "Solo sul sito (invio all'app TAC spento)", classe: "text-muted" },
};

export default function PaginaLead() {
  return (
    <Suspense fallback={<p className="contenitore py-10 text-muted">Carico…</p>}>
      <ElencoLead />
    </Suspense>
  );
}

async function ElencoLead() {
  const accesso = await accessoCorrente();
  if (accesso.stato !== "admin") return <AccessoNegato accesso={accesso} />;
  const lead = await elencoLead();

  return (
    <>
      <IntestazioneAdmin attiva="lead" />
      <main className="contenitore py-6">
        <h1 className="text-2xl font-bold tracking-[-0.02em]">Contatti ricevuti</h1>
        <p className="mt-1 text-sm text-muted">Dal più recente. Ogni contatto porta con sé l&apos;auto e da dove è arrivato.</p>

        {lead.length === 0 ? (
          <p className="mt-8 rounded-lg border border-dashed border-border-strong p-8 text-center text-muted">
            Nessun contatto per ora. Arriveranno qui da moduli e scheda tecnica.
          </p>
        ) : (
          <ul className="mt-6 grid gap-3">
            {lead.map((l) => {
              const invio = INVIO[l.stato_invio] ?? INVIO.in_attesa;
              const numero = l.telefono.replace(/[^\d+]/g, "");
              // Cellulare italiano senza prefisso (3xx…, 9-10 cifre): aggiungo 39 per wa.me.
              const wa = numero.replace(/^\+/, "").replace(/^(3\d{8,9})$/, "39$1");
              return (
                <li key={l.id} className="rounded-lg border border-border bg-surface p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="text-lg font-bold">{l.nome}</p>
                    <p className="cifre text-sm text-muted">{formatDataOra(l.creato_il)}</p>
                  </div>
                  <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="etichetta text-[0.6875rem]">Auto</dt>
                      <dd className="mt-0.5">
                        {l.auto?.slug ? (
                          <Link href={`/auto/${l.auto.slug}`} className="underline hover:text-accent-testo">
                            {l.auto_nome}
                          </Link>
                        ) : (
                          (l.auto_nome ?? "Nessuna in particolare")
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="etichetta text-[0.6875rem]">Richiesta</dt>
                      <dd className="mt-0.5">
                        {l.tipo === "valutazione" ? (
                          <Link href="/admin/valutazioni" className="underline hover:text-accent-testo">
                            {TIPO.valutazione}
                          </Link>
                        ) : (
                          (TIPO[l.tipo] ?? l.tipo)
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="etichetta text-[0.6875rem]">Provenienza</dt>
                      <dd className="mt-0.5">{descriviProvenienza(l)}</dd>
                    </div>
                    <div>
                      <dt className="etichetta text-[0.6875rem]">Pagina</dt>
                      <dd className="mt-0.5 break-all text-muted">{l.pagina ?? "—"}</dd>
                    </div>
                  </dl>
                  {l.messaggio && <p className="mt-3 rounded-md bg-card px-3 py-2 text-sm leading-relaxed">{l.messaggio}</p>}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <a href={`tel:${numero}`} className="pulsante pulsante-secondario min-h-11 px-3 text-sm">
                      <Phone aria-hidden="true" className="size-4" />
                      <span className="cifre">{l.telefono}</span>
                    </a>
                    <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener" className="pulsante pulsante-secondario min-h-11 px-3 text-sm">
                      <IconaWhatsapp className="size-4" />
                      WhatsApp
                    </a>
                    {l.email && (
                      <a href={`mailto:${l.email}`} className="text-sm text-muted underline hover:text-text">
                        {l.email}
                      </a>
                    )}
                    <span className={`ml-auto text-xs ${invio.classe}`}>{invio.testo}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}
