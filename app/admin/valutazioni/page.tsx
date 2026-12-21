import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Phone } from "lucide-react";
import { AccessoNegato, IntestazioneAdmin } from "@/components/admin/Guscio";
import { PraticaValutazione } from "@/components/admin/PraticaValutazione";
import { IconaWhatsapp } from "@/components/sito/IconaWhatsapp";
import { accessoCorrente, descriviProvenienza, elencoValutazioni, type ValutazioneAdmin } from "@/lib/admin/dati";
import { ETICHETTE } from "@/lib/auto/types";
import { formatDataOra, formatImmatricolazione, formatKm, formatPrezzo } from "@/lib/format";
import { ETICHETTE_VALUTAZIONE, etichettaCasella, type StatoPratica } from "@/lib/valutazione/costanti";

export const metadata: Metadata = { title: "Valutazioni" };

const STIMA: Record<string, string> = {
  in_attesa: "Stima in corso o interrotta",
  pronta: "Stima mostrata al cliente",
  non_disponibile: "Nessuna cifra mostrata al cliente",
  errore: "Stima automatica non riuscita",
};

export default function PaginaValutazioni() {
  return (
    <Suspense fallback={<p className="contenitore py-10 text-muted">Carico…</p>}>
      <ElencoValutazioni />
    </Suspense>
  );
}

async function ElencoValutazioni() {
  const accesso = await accessoCorrente();
  if (accesso.stato !== "admin") return <AccessoNegato accesso={accesso} />;
  const valutazioni = await elencoValutazioni();

  return (
    <>
      <IntestazioneAdmin attiva="valutazioni" />
      <main className="contenitore py-6">
        <h1 className="text-2xl font-bold tracking-[-0.02em]">Valutazioni</h1>
        <p className="mt-1 text-sm text-muted">
          Auto che i clienti vogliono venderti o darti in permuta. La stima automatica è solo un punto di partenza.
        </p>

        {valutazioni.length === 0 ? (
          <p className="mt-8 rounded-lg border border-dashed border-border-strong p-8 text-center text-muted">
            Nessuna valutazione per ora. Arriveranno qui dalla pagina &quot;Valuta la tua auto&quot;.
          </p>
        ) : (
          <ul className="mt-6 grid gap-4">
            {valutazioni.map((v) => (
              <li key={v.id} id={`v-${v.id}`} className="scroll-mt-28">
                <SchedaValutazione v={v} />
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}

function SchedaValutazione({ v }: { v: ValutazioneAdmin }) {
  const nome = [v.marca, v.modello, v.versione].filter(Boolean).join(" ");
  const m = v.motivazioni ?? {};
  const numero = v.lead?.telefono.replace(/[^\d+]/g, "") ?? "";
  const wa = numero.replace(/^\+/, "").replace(/^(3\d{8,9})$/, "39$1");
  const kmDiversi = m.km_letti_dal_quadro != null && Math.abs(m.km_letti_dal_quadro - v.km) > Math.max(2000, v.km * 0.05);

  return (
    <article className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-lg font-bold">{nome}</h2>
        <p className="cifre text-sm text-muted">{formatDataOra(v.creata_il)}</p>
      </div>
      <p className="mt-1 text-sm text-muted">
        {ETICHETTE_VALUTAZIONE.intento[v.intento]}
        {v.auto_interesse && (
          <>
            {" per la "}
            <Link href={`/auto/${v.auto_interesse.slug}`} className="text-text underline">
              {[v.auto_interesse.marca, v.auto_interesse.modello].filter(Boolean).join(" ")}
            </Link>
          </>
        )}
      </p>

      {v.foto.length > 0 && (
        <ul className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {v.foto.map((f) => (
            <li key={f.percorso} className="w-36 shrink-0">
              {f.url ? (
                <a href={f.url} target="_blank" rel="noopener" className="block overflow-hidden rounded-md border border-border">
                  {/* eslint-disable-next-line @next/next/no-img-element -- link firmato a scadenza del bucket privato */}
                  <img src={f.url} alt={etichettaCasella(f.inquadratura)} loading="lazy" className="aspect-[4/3] w-full bg-card object-cover" />
                </a>
              ) : (
                <div className="aspect-[4/3] rounded-md border border-border bg-card" />
              )}
              <p className="mt-1 truncate text-xs text-muted">{etichettaCasella(f.inquadratura)}</p>
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
        <Dato nome="Immatricolazione" valore={formatImmatricolazione(v.immatricolazione_mese, v.immatricolazione_anno)} />
        <Dato nome="Km dichiarati" valore={formatKm(v.km)} />
        <Dato nome="Alimentazione" valore={ETICHETTE.alimentazione[v.alimentazione as keyof typeof ETICHETTE.alimentazione] ?? v.alimentazione} />
        <Dato nome="Cambio" valore={ETICHETTE.cambio[v.cambio as keyof typeof ETICHETTE.cambio] ?? v.cambio} />
        <Dato nome="Condizioni" valore={ETICHETTE_VALUTAZIONE.condizioni[v.condizioni as keyof typeof ETICHETTE_VALUTAZIONE.condizioni] ?? v.condizioni} />
        <Dato nome="Tagliandi documentati" valore={v.tagliandi_documentati == null ? "Non so" : v.tagliandi_documentati ? "Sì" : "No"} />
        <Dato nome="Proprietari" valore={v.proprietari == null ? "Non so" : v.proprietari >= 4 ? "4 o più" : String(v.proprietari)} />
        <Dato nome="Targa" valore={v.targa ?? "—"} />
      </dl>
      {v.danni_note && (
        <p className="mt-3 rounded-md bg-card px-3 py-2 text-sm leading-relaxed">
          <span className="font-medium">Note del cliente: </span>
          {v.danni_note}
        </p>
      )}

      <div className="mt-4 rounded-md border border-border bg-bg p-3.5 text-sm">
        <p className="font-medium">{STIMA[v.stima_stato] ?? v.stima_stato}</p>
        {v.offerta_min != null && (
          <p className="cifre mt-1">
            Al cliente: <strong>{formatPrezzo(v.offerta_min)}</strong>
            {v.offerta_max != null && v.offerta_max !== v.offerta_min && v.fiducia !== "bassa" && (
              <> – <strong>{formatPrezzo(v.offerta_max)}</strong></>
            )}
            {v.fiducia === "bassa" && " (mostrata come «da»)"}
          </p>
        )}
        {v.mercato_min != null && v.mercato_min > 0 && (
          <p className="cifre mt-0.5 text-muted">
            Mercato stimato: {formatPrezzo(v.mercato_min)} – {formatPrezzo(v.mercato_max)}
            {v.ribasso_percentuale != null && `, ribasso ${v.ribasso_percentuale}%`}
            {v.fiducia && `, fiducia ${ETICHETTE_VALUTAZIONE.fiducia[v.fiducia as keyof typeof ETICHETTE_VALUTAZIONE.fiducia] ?? v.fiducia}`.toLowerCase()}
          </p>
        )}
        {m.km_letti_dal_quadro != null && (
          <p className={`cifre mt-0.5 ${kmDiversi ? "text-error" : "text-muted"}`}>
            Km letti sul quadro: {formatKm(m.km_letti_dal_quadro)}
            {kmDiversi && " (diversi da quelli dichiarati)"}
          </p>
        )}
        {(m.incongruenze?.length ?? 0) > 0 && <Elenco titolo="Da verificare" voci={m.incongruenze ?? []} />}
        {(m.danni_visti?.length ?? 0) > 0 && <Elenco titolo="Danni visti nelle foto" voci={m.danni_visti ?? []} />}
        {m.note_per_il_venditore && <p className="mt-2 leading-relaxed">{m.note_per_il_venditore}</p>}
        {v.errore && <p className="mt-1 text-xs text-muted">Dettaglio tecnico: {v.errore}</p>}
      </div>

      {v.lead && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-2 font-bold">{v.lead.nome}</span>
          <a href={`tel:${numero}`} className="pulsante pulsante-secondario min-h-11 px-3 text-sm">
            <Phone aria-hidden="true" className="size-4" />
            <span className="cifre">{v.lead.telefono}</span>
          </a>
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener" className="pulsante pulsante-secondario min-h-11 px-3 text-sm">
            <IconaWhatsapp className="size-4" />
            WhatsApp
          </a>
          {v.lead.email && (
            <a href={`mailto:${v.lead.email}`} className="text-sm text-muted underline hover:text-text">
              {v.lead.email}
            </a>
          )}
          <span className="ml-auto text-xs text-muted">{descriviProvenienza(v.lead)}</span>
        </div>
      )}

      <div className="mt-4 border-t border-border pt-4">
        <PraticaValutazione id={v.id} statoIniziale={v.stato_pratica as StatoPratica} noteIniziali={v.note_interne} />
      </div>
    </article>
  );
}

function Dato({ nome, valore }: { nome: string; valore: string }) {
  return (
    <div>
      <dt className="etichetta">{nome}</dt>
      <dd className="cifre mt-0.5">{valore}</dd>
    </div>
  );
}

function Elenco({ titolo, voci }: { titolo: string; voci: string[] }) {
  return (
    <div className="mt-2">
      <p className="font-medium">{titolo}</p>
      <ul className="mt-0.5 list-disc pl-5 text-muted">
        {voci.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  );
}
