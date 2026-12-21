"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { inviaValutazione } from "@/app/azioni/valutazione";
import { ALIMENTAZIONI, CAMBI, CARROZZERIE, ETICHETTE } from "@/lib/auto/types";
import { MARCHE_ALFABETICHE } from "@/lib/auto/marche";
import { erroriPerCampo } from "@/lib/lead/schema";
import { CAMPI_TRACCIAMENTO, leggiProvenienzaSalvata } from "@/lib/lead/provenienza";
import {
  CASELLE_OBBLIGATORIE,
  CONDIZIONI_VALUTAZIONE,
  ETICHETTE_VALUTAZIONE,
  INTENTI,
  etichettaCasella,
  type CondizioniValutazione,
  type Intento,
} from "@/lib/valutazione/costanti";
import { autoValutazioneSchema } from "@/lib/valutazione/schema";
import { STATO_VALUTAZIONE_INIZIALE } from "@/lib/valutazione/stato-form";
import { Campo, Scelte, attributiErrore } from "./Campi";
import { FotoValutazione, type StatoFoto } from "./FotoValutazione";
import { RisultatoValutazione } from "./RisultatoValutazione";

export interface AutoPerPermuta {
  id: string;
  slug: string;
  nome: string;
}

const PASSI = ["L'auto", "Condizioni", "Foto", "Contatti"] as const;

const CAMPI_PER_PASSO: Record<number, readonly string[]> = {
  0: ["marca", "modello", "versione", "immatricolazione_mese", "immatricolazione_anno", "km", "alimentazione", "cambio", "carrozzeria", "targa"],
  1: ["condizioni", "tagliandi_documentati", "proprietari", "danni_note"],
  2: ["foto", "bozza", "bozza_token"],
};

const schemaPasso = {
  0: autoValutazioneSchema.pick({
    marca: true,
    modello: true,
    versione: true,
    immatricolazione_mese: true,
    immatricolazione_anno: true,
    km: true,
    alimentazione: true,
    cambio: true,
    carrozzeria: true,
    targa: true,
  }),
  1: autoValutazioneSchema.pick({ condizioni: true, tagliandi_documentati: true, proprietari: true, danni_note: true }),
} as const;

function passoDelCampo(campo: string): number {
  for (const [passo, campi] of Object.entries(CAMPI_PER_PASSO)) {
    if (campi.includes(campo)) return Number(passo);
  }
  return 3;
}

const ANNO_CORRENTE = new Date().getFullYear();
const ANNI = Array.from({ length: ANNO_CORRENTE + 1 - 1980 + 1 }, (_, i) => ANNO_CORRENTE + 1 - i);
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const ALTRA_MARCA = "__altra";

const nessunaIscrizione = () => () => {};
const slugDallIndirizzo = () => new URLSearchParams(window.location.search).get("auto");

/**
 * Valutazione in 4 passi, tutti nello stesso <form>: i passi non attivi sono nascosti ma restano
 * montati, così i dati non si perdono tornando indietro. L'invio non usa <form action>, che
 * svuoterebbe i campi dopo un errore: si chiama l'azione dentro una transizione.
 */
export function FormValutazione({
  autoInVendita,
  whatsapp,
  telefono,
}: {
  autoInVendita: AutoPerPermuta[];
  whatsapp: string | null;
  telefono: { mostrato: string; href: string } | null;
}) {
  const [stato, azione, inviando] = useActionState(inviaValutazione, STATO_VALUTAZIONE_INIZIALE);
  const [, startTransition] = useTransition();
  const [passo, setPasso] = useState(0);
  const [erroriLocali, setErroriLocali] = useState<Record<string, string>>({});
  const [marcaScelta, setMarcaScelta] = useState("");
  const [cambio, setCambio] = useState<(typeof CAMBI)[number] | "">("");
  const [condizioni, setCondizioni] = useState<CondizioniValutazione | "">("");
  const [tagliandi, setTagliandi] = useState<"si" | "no" | "">("");
  const [intentoScelto, setIntento] = useState<Intento | null>(null);
  const [autoInteresseScelta, setAutoInteresse] = useState<string | null>(null);
  const [statoFoto, setStatoFoto] = useState<StatoFoto>({ caricate: [], inCorso: false });
  const [nomeAuto, setNomeAuto] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const titoloRef = useRef<HTMLHeadingElement>(null);
  const primoRender = useRef(true);
  const id = useId();

  // Arrivo da una scheda auto (?auto=slug): permuta già scelta con quell'auto, finché non si cambia.
  const slug = useSyncExternalStore(nessunaIscrizione, slugDallIndirizzo, () => null);
  const autoDaScheda = slug ? autoInVendita.find((x) => x.slug === slug) : undefined;
  const intento: Intento | "" = intentoScelto ?? (autoDaScheda ? "permuta" : "");
  const autoInteresse = autoInteresseScelta ?? autoDaScheda?.id ?? "";

  // Errori dal server: si torna al passo del primo campo sbagliato (aggiornamento durante il render).
  const [statoVisto, setStatoVisto] = useState(stato);
  // Campi modificati dopo l'ultimo invio: il loro errore dal server non vale più.
  const [toccati, setToccati] = useState<ReadonlySet<string>>(new Set());
  if (stato !== statoVisto) {
    setStatoVisto(stato);
    setToccati(new Set());
    const campi = stato.stato === "errore" ? Object.keys(stato.errori) : [];
    if (campi.length > 0) setPasso(Math.min(...campi.map(passoDelCampo)));
  }

  // Al cambio di passo il focus va sul titolo del passo, così lo legge anche chi usa un lettore di schermo.
  useEffect(() => {
    if (primoRender.current) {
      primoRender.current = false;
      return;
    }
    titoloRef.current?.focus();
    titoloRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [passo]);


  const erroriServer = Object.fromEntries(Object.entries(stato.errori).filter(([c]) => !toccati.has(c)));
  const errori = { ...erroriServer, ...erroriLocali };
  const errore = (c: string) => errori[c];

  function valori(): Record<string, unknown> {
    const fd = new FormData(formRef.current ?? undefined);
    const o: Record<string, unknown> = {};
    for (const [k, v] of fd.entries()) if (typeof v === "string") o[k] = v;
    return o;
  }

  function controllaPasso(p: number): boolean {
    let nuovi: Record<string, string> = {};
    if (p === 0 || p === 1) {
      const esito = schemaPasso[p].safeParse(valori());
      if (!esito.success) nuovi = erroriPerCampo(esito.error);
    }
    if (p === 2) {
      const mancanti = CASELLE_OBBLIGATORIE.filter((c) => !statoFoto.caricate.includes(c));
      if (statoFoto.inCorso) nuovi.foto = "Aspetta che le foto finiscano di caricarsi.";
      else if (mancanti.length > 0) nuovi.foto = `Mancano queste foto: ${mancanti.map(etichettaCasella).join(", ")}.`;
    }
    setErroriLocali(nuovi);
    if (Object.keys(nuovi).length > 0) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLElement>("fieldset:not([hidden]) [aria-invalid=true]")?.focus(),
      );
      return false;
    }
    return true;
  }

  function avanti() {
    if (!controllaPasso(passo)) return;
    if (passo === 0) {
      const v = valori();
      setNomeAuto([v.marca, v.modello].filter(Boolean).join(" "));
    }
    setPasso((p) => Math.min(p + 1, PASSI.length - 1));
  }

  function invia(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (passo < PASSI.length - 1) {
      avanti();
      return;
    }
    for (const p of [0, 1, 2]) {
      if (!controllaPasso(p)) {
        setPasso(p);
        return;
      }
    }
    setErroriLocali({});
    const fd = new FormData(e.currentTarget);
    const prov = leggiProvenienzaSalvata();
    fd.set("pagina", `${window.location.pathname}${window.location.search}`.slice(0, 500));
    if (prov?.pagina_ingresso) fd.set("pagina_ingresso", prov.pagina_ingresso);
    if (prov?.referrer) fd.set("referrer", prov.referrer);
    for (const c of CAMPI_TRACCIAMENTO) {
      const v = prov?.[c];
      if (v) fd.set(c, v);
    }
    startTransition(() => azione(fd));
  }

  if (stato.stato === "inviato") {
    return (
      <RisultatoValutazione
        stima={stato.stima}
        motivi={stato.motivi}
        nomeAuto={nomeAuto}
        whatsapp={whatsapp}
        telefono={telefono}
      />
    );
  }

  const nascosto = (p: number) => passo !== p;
  // L'errore sulle foto sparisce da solo quando le obbligatorie sono tutte caricate.
  const fotoComplete = !statoFoto.inCorso && CASELLE_OBBLIGATORIE.every((c) => statoFoto.caricate.includes(c));
  const erroreFoto = fotoComplete ? undefined : errore("foto");

  return (
    <form
      ref={formRef}
      onSubmit={invia}
      onChange={(e) => {
        const bersaglio = e.target as unknown as { name?: string };
        const nome = bersaglio.name;
        if (nome && stato.errori[nome] && !toccati.has(nome)) setToccati((t) => new Set(t).add(nome));
      }}
      noValidate className="rounded-lg border border-border bg-surface">
      {/* Avanzamento: quattro caselle come le colonne di un modulo */}
      <ol className="grid grid-cols-4 border-b border-border" aria-label="Passi della valutazione">
        {PASSI.map((nome, i) => (
          <li
            key={nome}
            aria-current={i === passo ? "step" : undefined}
            className={`relative px-2 py-3 text-center sm:px-4 sm:text-left ${i > 0 ? "border-l border-border" : ""}`}
          >
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 -bottom-px h-0.5 ${i === passo ? "bg-accent" : i < passo ? "bg-text" : "bg-transparent"}`}
            />
            <span className={`cifre block text-xs ${i <= passo ? "text-text" : "text-muted"}`}>{i + 1}</span>
            <span className={`mt-0.5 block truncate text-[0.8125rem] font-medium sm:text-sm ${i === passo ? "text-text" : "text-muted"}`}>
              {nome}
            </span>
            <span className="sr-only">{i < passo ? ", fatto" : i === passo ? ", passo attuale" : ""}</span>
          </li>
        ))}
      </ol>

      <div className="p-5 sm:p-8">
        <h2 ref={titoloRef} tabIndex={-1} className="text-2xl font-bold tracking-[-0.02em] outline-none">
          {passo === 0 && "Che auto è"}
          {passo === 1 && "Com'è tenuta"}
          {passo === 2 && "Le foto"}
          {passo === 3 && "Dove ti richiamiamo"}
        </h2>
        <p className="mt-1.5 max-w-[56ch] text-[0.9375rem] leading-relaxed text-muted">
          {passo === 0 && "I dati sono sul libretto. Se non ricordi la versione, lasciala vuota."}
          {passo === 1 && "Dicci com'è davvero: la stima si confronta con le foto, e dal vivo si vede tutto."}
          {passo === 2 && "Scatta all'aperto, con l'auto pulita e la luce alle spalle. Vanno bene le foto del telefono."}
          {passo === 3 && "Vedi la stima appena invii. Alessio ti richiama per vederla e farti la proposta."}
        </p>

        {/* campo trappola per i bot: invisibile alle persone e ai lettori di schermo */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Sito web
            <input type="text" name="sito_web" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {/* Passo 1: l'auto */}
        <fieldset hidden={nascosto(0)} className="mt-6 grid gap-5 sm:grid-cols-2">
          <legend className="sr-only">Che auto è</legend>
          <Campo id={`${id}-marca`} etichetta="Marca" errore={marcaScelta === ALTRA_MARCA ? undefined : errore("marca")}>
            <select
              id={`${id}-marca`}
              name={marcaScelta === ALTRA_MARCA ? undefined : "marca"}
              value={marcaScelta}
              onChange={(e) => setMarcaScelta(e.target.value)}
              className="campo"
              {...attributiErrore(`${id}-marca`, marcaScelta === ALTRA_MARCA ? undefined : errore("marca"))}
            >
              <option value="">Scegli</option>
              {MARCHE_ALFABETICHE.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
              <option value={ALTRA_MARCA}>Altra marca</option>
            </select>
          </Campo>
          {marcaScelta === ALTRA_MARCA && (
            <Campo id={`${id}-marca-altra`} etichetta="Quale marca" errore={errore("marca")}>
              <input id={`${id}-marca-altra`} name="marca" className="campo" autoComplete="off" {...attributiErrore(`${id}-marca-altra`, errore("marca"))} />
            </Campo>
          )}
          <Campo id={`${id}-modello`} etichetta="Modello" errore={errore("modello")}>
            <input id={`${id}-modello`} name="modello" placeholder="es. Golf" className="campo" autoComplete="off" {...attributiErrore(`${id}-modello`, errore("modello"))} />
          </Campo>
          <Campo id={`${id}-versione`} etichetta="Versione" facoltativo errore={errore("versione")} className="sm:col-span-2">
            <input id={`${id}-versione`} name="versione" placeholder="es. 1.6 TDI Sport" className="campo" autoComplete="off" />
          </Campo>

          <div className="grid grid-cols-[1fr_1.2fr] gap-3">
            <Campo id={`${id}-anno`} etichetta="Anno" errore={errore("immatricolazione_anno")}>
              <select id={`${id}-anno`} name="immatricolazione_anno" defaultValue="" className="campo cifre" {...attributiErrore(`${id}-anno`, errore("immatricolazione_anno"))}>
                <option value="">Anno</option>
                {ANNI.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo id={`${id}-mese`} etichetta="Mese" facoltativo>
              <select id={`${id}-mese`} name="immatricolazione_mese" defaultValue="" className="campo">
                <option value="">Non ricordo</option>
                {MESI.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </Campo>
          </div>
          <Campo id={`${id}-km`} etichetta="Chilometri" errore={errore("km")}>
            <input
              id={`${id}-km`}
              name="km"
              inputMode="numeric"
              placeholder="es. 148000"
              className="campo cifre"
              autoComplete="off"
              {...attributiErrore(`${id}-km`, errore("km"))}
            />
          </Campo>

          <Campo id={`${id}-alim`} etichetta="Alimentazione" errore={errore("alimentazione")}>
            <select id={`${id}-alim`} name="alimentazione" defaultValue="" className="campo" {...attributiErrore(`${id}-alim`, errore("alimentazione"))}>
              <option value="">Scegli</option>
              {ALIMENTAZIONI.map((a) => (
                <option key={a} value={a}>
                  {ETICHETTE.alimentazione[a]}
                </option>
              ))}
            </select>
          </Campo>
          <Scelte
            nome="cambio"
            legenda="Cambio"
            colonne={2}
            valore={cambio}
            onCambio={setCambio}
            errore={errore("cambio")}
            opzioni={CAMBI.map((c) => ({ valore: c, etichetta: ETICHETTE.cambio[c] }))}
          />
          <Campo id={`${id}-carr`} etichetta="Carrozzeria" facoltativo>
            <select id={`${id}-carr`} name="carrozzeria" defaultValue="" className="campo">
              <option value="">Scegli</option>
              {CARROZZERIE.map((c) => (
                <option key={c} value={c}>
                  {ETICHETTE.carrozzeria[c]}
                </option>
              ))}
            </select>
          </Campo>
          <Campo id={`${id}-targa`} etichetta="Targa" facoltativo errore={errore("targa")} aiuto="Ci aiuta a ritrovare la versione esatta.">
            <input
              id={`${id}-targa`}
              name="targa"
              placeholder="AB123CD"
              className="campo uppercase placeholder:normal-case"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              {...attributiErrore(`${id}-targa`, errore("targa"))}
            />
          </Campo>
        </fieldset>

        {/* Passo 2: condizioni */}
        <fieldset hidden={nascosto(1)} className="mt-6 grid gap-6">
          <legend className="sr-only">Com&apos;è tenuta</legend>
          <Scelte
            nome="condizioni"
            legenda="Condizioni generali"
            colonne={2}
            valore={condizioni}
            onCambio={setCondizioni}
            errore={errore("condizioni")}
            opzioni={CONDIZIONI_VALUTAZIONE.map((c) => ({
              valore: c,
              etichetta: ETICHETTE_VALUTAZIONE.condizioni[c],
              aiuto: ETICHETTE_VALUTAZIONE.condizioniAiuto[c],
            }))}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Scelte
              nome="tagliandi_documentati"
              legenda="Tagliandi con fatture o libretto"
              facoltativo
              colonne={3}
              valore={tagliandi}
              onCambio={setTagliandi}
              opzioni={[
                { valore: "si", etichetta: "Sì" },
                { valore: "no", etichetta: "No" },
                { valore: "", etichetta: "Non so" },
              ]}
            />
            <Campo id={`${id}-prop`} etichetta="Proprietari, te compreso" facoltativo>
              <select id={`${id}-prop`} name="proprietari" defaultValue="" className="campo cifre">
                <option value="">Non so</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4 o più</option>
              </select>
            </Campo>
          </div>
          <Campo
            id={`${id}-danni`}
            etichetta="Danni, difetti o lavori da fare"
            facoltativo
            errore={errore("danni_note")}
            aiuto="Botte, spie accese, rumori, gomme da cambiare. Dirlo adesso evita sorprese dal vivo."
          >
            <textarea id={`${id}-danni`} name="danni_note" rows={3} maxLength={2000} className="campo min-h-24 resize-y" />
          </Campo>
        </fieldset>

        {/* Passo 3: foto (montato sempre, così i caricamenti continuano anche cambiando passo) */}
        <fieldset hidden={nascosto(2)} className="mt-6" aria-describedby={erroreFoto ? "foto-err" : undefined}>
          <legend className="sr-only">Le foto</legend>
          <FotoValutazione errore={erroreFoto} onCambio={setStatoFoto} />
        </fieldset>

        {/* Passo 4: contatti */}
        <fieldset hidden={nascosto(3)} className="mt-6 grid gap-5">
          <legend className="sr-only">Dove ti richiamiamo</legend>
          <Scelte
            nome="intento"
            legenda="Cosa vuoi fare"
            colonne={2}
            valore={intento}
            onCambio={setIntento}
            errore={errore("intento")}
            opzioni={INTENTI.map((i) => ({
              valore: i,
              etichetta: ETICHETTE_VALUTAZIONE.intento[i],
              aiuto: i === "vendita" ? "Ti paghiamo l'auto" : "La scaliamo dal prezzo di un'auto nostra",
            }))}
          />
          {intento === "permuta" && autoInVendita.length > 0 && (
            <Campo id={`${id}-interesse`} etichetta="Per quale auto" facoltativo>
              <select
                id={`${id}-interesse`}
                name="auto_interesse_id"
                value={autoInteresse}
                onChange={(e) => setAutoInteresse(e.target.value)}
                className="campo"
              >
                <option value="">Non ho ancora scelto</option>
                {autoInVendita.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nome}
                  </option>
                ))}
              </select>
            </Campo>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <Campo id={`${id}-nome`} etichetta="Nome" errore={errore("nome")}>
              <input id={`${id}-nome`} name="nome" autoComplete="name" className="campo" {...attributiErrore(`${id}-nome`, errore("nome"))} />
            </Campo>
            <Campo id={`${id}-tel`} etichetta="Telefono" errore={errore("telefono")}>
              <input
                id={`${id}-tel`}
                name="telefono"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="333 123 4567"
                className="campo cifre"
                {...attributiErrore(`${id}-tel`, errore("telefono"))}
              />
            </Campo>
          </div>
          <Campo id={`${id}-email`} etichetta="Email" facoltativo errore={errore("email")}>
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              className="campo"
              {...attributiErrore(`${id}-email`, errore("email"))}
            />
          </Campo>
          <div>
            <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug">
              <input
                type="checkbox"
                name="consenso_privacy"
                className="mt-0.5 size-5 shrink-0 accent-accent"
                {...attributiErrore(`${id}-cons`, errore("consenso_privacy"))}
              />
              {/* Stesso testo di TESTO_CONSENSO_VALUTAZIONE, salvato con il lead */}
              <span className="text-muted">
                Ho letto l&apos;
                <Link href="/privacy" className="text-text underline" target="_blank">
                  informativa privacy
                </Link>{" "}
                e accetto che Progetto d&apos;Impresa SRLS usi dati e foto per una stima automatica della mia auto e mi
                ricontatti per la valutazione.
              </span>
            </label>
            {errore("consenso_privacy") && (
              <p id={`${id}-cons-err`} className="mt-1.5 text-sm text-error">
                {errore("consenso_privacy")}
              </p>
            )}
          </div>
        </fieldset>

        {stato.stato === "errore" && stato.messaggio && Object.keys(erroriLocali).length === 0 && (
          <p role="alert" className="mt-6 rounded-md border border-error/50 px-3 py-2 text-sm text-text">
            {stato.messaggio}
          </p>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          {passo > 0 ? (
            <button
              type="button"
              onClick={() => {
                setErroriLocali({});
                setPasso((p) => p - 1);
              }}
              className="pulsante pulsante-secondario"
              disabled={inviando}
            >
              Indietro
            </button>
          ) : (
            <span className="hidden sm:block" />
          )}
          {passo < PASSI.length - 1 ? (
            <button type="submit" className="pulsante pulsante-primario sm:min-w-48">
              Avanti: {PASSI[passo + 1].toLowerCase()}
            </button>
          ) : (
            <button type="submit" className="pulsante pulsante-primario sm:min-w-56" disabled={inviando}>
              {inviando ? "Guardiamo dati e foto…" : "Calcola la stima"}
            </button>
          )}
        </div>
        {inviando && (
          <p role="status" className="mt-3 text-sm text-muted sm:text-right">
            Può volerci fino a un minuto: non chiudere la pagina.
          </p>
        )}
      </div>
    </form>
  );
}
