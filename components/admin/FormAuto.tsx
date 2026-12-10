"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, Plus, Trash2 } from "lucide-react";
import { cambiaStato, eliminaAuto, salvaAuto, type DatiSalvataggio } from "@/app/admin/azioni";
import { cvToKw, formatDataOra, kwToCv } from "@/lib/format";
import { ETICHETTE, type Auto, type Stato } from "@/lib/auto/types";
import { Blocco, CampoMese, CampoNumero, CampoScelta, CampoSiNo, CampoTesto, Etichetta } from "./Campi";
import { GestoreFoto, type FotoAdmin } from "./GestoreFoto";

const MARCHE = [
  "Alfa Romeo", "Audi", "BMW", "Citroën", "Dacia", "DS", "Fiat", "Ford", "Honda", "Hyundai", "Jeep", "Kia",
  "Lancia", "Land Rover", "Mazda", "Mercedes-Benz", "Mini", "Mitsubishi", "Nissan", "Opel", "Peugeot", "Renault",
  "Seat", "Skoda", "Smart", "Suzuki", "Tesla", "Toyota", "Volkswagen", "Volvo",
];

function datiIniziali(a: Auto): DatiSalvataggio {
  return {
    in_evidenza: a.in_evidenza,
    marca: a.marca,
    modello: a.modello,
    versione: a.versione,
    descrizione: a.descrizione,
    prezzo: a.prezzo,
    condizioni: a.condizioni,
    classe: a.classe,
    cambio: a.cambio,
    carrozzeria: a.carrozzeria,
    immatricolazione_mese: a.immatricolazione_mese,
    immatricolazione_anno: a.immatricolazione_anno,
    potenza_kw: a.potenza_kw,
    potenza_cv: a.potenza_cv,
    trazione: a.trazione,
    km: a.km,
    alimentazione: a.alimentazione,
    posti: a.posti,
    colore: a.colore,
    porte: a.porte,
    cilindrata: a.cilindrata,
    proprietari: a.proprietari,
    neopatentati: a.neopatentati,
    manutenzioni: a.manutenzioni,
    altri_interventi: a.altri_interventi,
    danni_presenti: a.danni_presenti,
    danni: a.danni,
    carfax_disponibile: a.carfax_disponibile,
    carfax_url: a.carfax_url,
    garanzia_attiva: a.garanzia_attiva,
    garanzia_durata: a.garanzia_durata,
    garanzia_copertura: a.garanzia_copertura,
    copertina_foto_id: a.copertina_foto_id,
  };
}

type Salvataggio = { stato: "salvato"; alle: string } | { stato: "in_corso" } | { stato: "da_salvare" } | { stato: "errore"; testo: string };

/**
 * Form "Nuova auto" (docs/scheda-auto.md): blocchi che si aprono, salvataggio automatico come bozza,
 * "Pubblica" controlla campi obbligatori e almeno 6 foto con copertina.
 */
export function FormAuto({ auto, garanziaConfermata }: { auto: Auto; garanziaConfermata: boolean }) {
  const [dati, setDati] = useState<DatiSalvataggio>(() => datiIniziali(auto));
  const [stato, setStato] = useState<Stato>(auto.stato);
  const slug = auto.slug;
  const [foto, setFoto] = useState<FotoAdmin[]>(() =>
    [...auto.foto].sort((a, b) => a.ordine - b.ordine).map((f) => ({ id: f.id, url: f.url, inquadratura: f.inquadratura })),
  );
  const [salvataggio, setSalvataggio] = useState<Salvataggio>({ stato: "salvato", alle: auto.modificata_il });
  const [problemi, setProblemi] = useState<string[]>([]);
  const [inCorso, startTransition] = useTransition();
  const primo = useRef(true);
  const ultimo = useRef(dati);

  const imposta = <K extends keyof DatiSalvataggio>(k: K, v: DatiSalvataggio[K]) => setDati((d) => ({ ...d, [k]: v }));
  const m = dati.manutenzioni!;
  const impostaM = <K extends keyof typeof m>(k: K, v: Partial<(typeof m)[K]>) =>
    setDati((d) => ({ ...d, manutenzioni: { ...d.manutenzioni!, [k]: { ...d.manutenzioni![k], ...v } } }));

  // Salvataggio automatico 1,2 s dopo l'ultima modifica.
  useEffect(() => {
    if (primo.current) {
      primo.current = false;
      return;
    }
    ultimo.current = dati;
    setSalvataggio({ stato: "da_salvare" });
    const t = setTimeout(async () => {
      setSalvataggio({ stato: "in_corso" });
      const r = await salvaAuto(auto.id, dati);
      if (ultimo.current !== dati) return; // è arrivata un'altra modifica nel frattempo
      setSalvataggio(r.ok ? { stato: "salvato", alle: r.alle } : { stato: "errore", testo: r.errore });
    }, 1200);
    return () => clearTimeout(t);
  }, [dati, auto.id]);

  // Avvisa se si chiude la pagina prima che l'ultimo salvataggio sia partito.
  useEffect(() => {
    if (salvataggio.stato !== "da_salvare" && salvataggio.stato !== "in_corso") return;
    const avvisa = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avvisa);
    return () => window.removeEventListener("beforeunload", avvisa);
  }, [salvataggio.stato]);

  async function salvaSubito() {
    const r = await salvaAuto(auto.id, dati);
    setSalvataggio(r.ok ? { stato: "salvato", alle: r.alle } : { stato: "errore", testo: r.errore });
    return r.ok;
  }

  function vaiA(nuovo: Stato) {
    startTransition(async () => {
      if (!(await salvaSubito())) return;
      const r = await cambiaStato(auto.id, nuovo);
      if (r.ok) {
        setStato(nuovo);
        setProblemi([]);
        // lo slug definitivo nasce alla prima pubblicazione
        if (slug.startsWith("bozza-")) window.location.reload();
      } else {
        setProblemi(r.problemi ?? [r.errore]);
      }
    });
  }

  const pubblicata = stato !== "bozza";

  return (
    <div className="grid gap-4 pb-28">
      {/* Stato e pubblicazione */}
      <section aria-label="Pubblicazione" className="rounded-lg border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">
            Stato: <strong className="font-bold">{ETICHETTE.stato[stato]}</strong>
          </p>
          {pubblicata && (
            <Link href={`/auto/${slug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm hover:text-accent-testo">
              Apri la scheda pubblica
              <ExternalLink aria-hidden="true" className="size-3.5" />
            </Link>
          )}
        </div>
        {pubblicata ? (
          <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Cambia stato">
            {(["disponibile", "prenotata", "venduta"] as const).map((s) => (
              <button
                key={s}
                type="button"
                disabled={inCorso}
                aria-pressed={stato === s}
                onClick={() => stato !== s && vaiA(s)}
                className={`min-h-11 rounded-md border px-2 text-sm font-medium ${
                  stato === s ? "border-text bg-text text-bg" : "border-border bg-card hover:border-border-strong"
                }`}
              >
                {ETICHETTE.stato[s]}
              </button>
            ))}
          </div>
        ) : (
          <button type="button" className="pulsante pulsante-primario mt-3 w-full" disabled={inCorso} onClick={() => vaiA("disponibile")}>
            {inCorso ? "Controllo…" : "Pubblica sul sito"}
          </button>
        )}
        {problemi.length > 0 && (
          <div role="alert" className="mt-3 rounded-md border border-error/50 p-3 text-sm">
            <p className="flex items-center gap-2 font-bold">
              <AlertTriangle aria-hidden="true" className="size-4 text-error" />
              Prima di pubblicare:
            </p>
            <ul className="mt-1.5 list-disc pl-6 text-muted">
              {problemi.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}
        {pubblicata && (
          <button type="button" className="mt-3 text-sm text-muted underline hover:text-text" disabled={inCorso} onClick={() => vaiA("bozza")}>
            Togli dal sito (torna in bozza)
          </button>
        )}
      </section>

      <Blocco titolo="Vendita" descrizione="Marca, modello, prezzo" aperto>
        <div className="grid gap-4 sm:grid-cols-2">
          <CampoTesto etichetta="Marca" valore={dati.marca ?? null} onCambia={(v) => imposta("marca", v)} lista={MARCHE} />
          <CampoTesto etichetta="Modello" valore={dati.modello ?? null} onCambia={(v) => imposta("modello", v)} placeholder="A1 Sportback" />
        </div>
        <CampoTesto etichetta="Versione / allestimento" valore={dati.versione ?? null} onCambia={(v) => imposta("versione", v)} placeholder="1.6 TDI Ambition" />
        <CampoNumero
          etichetta="Prezzo"
          euro
          unita="€"
          valore={dati.prezzo ?? null}
          onCambia={(v) => imposta("prezzo", v)}
          nota="se lo abbassi, la card mostra “Prezzo ribassato” e l'auto torna in cima"
        />
        <CampoSiNo
          etichetta="In evidenza nella home"
          valore={dati.in_evidenza ?? false}
          onCambia={(v) => imposta("in_evidenza", v === true)}
        />
      </Blocco>

      <Blocco titolo="Dati in evidenza" descrizione="Km, anno, motore, cambio…">
        <div className="grid gap-4 sm:grid-cols-2">
          <CampoNumero etichetta="Chilometri" unita="km" valore={dati.km ?? null} onCambia={(v) => imposta("km", v)} />
          <div className="grid grid-cols-2 gap-3">
            <CampoNumero etichetta="Mese immatr." valore={dati.immatricolazione_mese ?? null} onCambia={(v) => imposta("immatricolazione_mese", v)} placeholder="4" />
            <CampoNumero etichetta="Anno" valore={dati.immatricolazione_anno ?? null} onCambia={(v) => imposta("immatricolazione_anno", v)} placeholder="2016" />
          </div>
          <CampoScelta etichetta="Alimentazione" valore={dati.alimentazione ?? null} onCambia={(v) => imposta("alimentazione", v)} opzioni={ETICHETTE.alimentazione} />
          <CampoScelta etichetta="Cambio" valore={dati.cambio ?? null} onCambia={(v) => imposta("cambio", v)} opzioni={ETICHETTE.cambio} />
          <CampoNumero
            etichetta="Potenza"
            unita="kW"
            valore={dati.potenza_kw ?? null}
            onCambia={(v) => setDati((d) => ({ ...d, potenza_kw: v, potenza_cv: v != null && d.potenza_cv == null ? kwToCv(v) : d.potenza_cv }))}
            nota="scrivi kW o CV, l'altro si calcola"
          />
          <CampoNumero
            etichetta="Potenza"
            unita="CV"
            valore={dati.potenza_cv ?? null}
            onCambia={(v) => setDati((d) => ({ ...d, potenza_cv: v, potenza_kw: v != null && d.potenza_kw == null ? cvToKw(v) : d.potenza_kw }))}
          />
          <CampoScelta etichetta="Carrozzeria" valore={dati.carrozzeria ?? null} onCambia={(v) => imposta("carrozzeria", v)} opzioni={ETICHETTE.carrozzeria} />
          <CampoScelta etichetta="Trazione" valore={dati.trazione ?? null} onCambia={(v) => imposta("trazione", v)} opzioni={ETICHETTE.trazione} />
          <CampoScelta etichetta="Classe ambientale" valore={dati.classe ?? null} onCambia={(v) => imposta("classe", v)} opzioni={ETICHETTE.classe} />
          <CampoScelta etichetta="Condizioni" valore={dati.condizioni ?? null} onCambia={(v) => imposta("condizioni", v)} opzioni={ETICHETTE.condizioni} />
          <CampoNumero etichetta="Posti" valore={dati.posti ?? null} onCambia={(v) => imposta("posti", v)} />
          <CampoSiNo etichetta="Adatta ai neopatentati" valore={dati.neopatentati ?? null} onCambia={(v) => imposta("neopatentati", v)} nota="lo decidi tu" />
        </div>
        <p className="etichetta pt-2">Facoltativi</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <CampoTesto etichetta="Colore" valore={dati.colore ?? null} onCambia={(v) => imposta("colore", v)} />
          <CampoNumero etichetta="Porte" valore={dati.porte ?? null} onCambia={(v) => imposta("porte", v)} />
          <CampoNumero etichetta="Cilindrata" unita="cm³" valore={dati.cilindrata ?? null} onCambia={(v) => imposta("cilindrata", v)} />
          <CampoNumero etichetta="Proprietari precedenti" valore={dati.proprietari ?? null} onCambia={(v) => imposta("proprietari", v)} />
        </div>
      </Blocco>

      <Blocco titolo="Manutenzioni e danni" descrizione="La radiografia dell'auto">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 font-bold">Ultimo tagliando</legend>
          <CampoNumero etichetta="A quanti km" unita="km" valore={m.tagliando.km} onCambia={(v) => impostaM("tagliando", { km: v })} />
          <CampoMese etichetta="Quando" valore={m.tagliando.data} onCambia={(v) => impostaM("tagliando", { data: v })} />
        </fieldset>
        <fieldset className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <legend className="sr-only">Distribuzione</legend>
          <div className="sm:col-span-2">
            <CampoSiNo etichetta="Distribuzione e pompa dell'acqua fatte" valore={m.distribuzione.fatto} onCambia={(v) => impostaM("distribuzione", { fatto: v })} />
          </div>
          {m.distribuzione.fatto && (
            <>
              <CampoNumero etichetta="A quanti km" unita="km" valore={m.distribuzione.km} onCambia={(v) => impostaM("distribuzione", { km: v })} />
              <CampoMese etichetta="Quando" valore={m.distribuzione.data} onCambia={(v) => impostaM("distribuzione", { data: v })} />
            </>
          )}
        </fieldset>
        <fieldset className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <legend className="sr-only">Gomme</legend>
          <div className="sm:col-span-2">
            <CampoSiNo etichetta="Gomme cambiate" valore={m.gomme.fatto} onCambia={(v) => impostaM("gomme", { fatto: v })} />
          </div>
          {m.gomme.fatto && (
            <>
              <CampoNumero etichetta="A quanti km" unita="km" valore={m.gomme.km} onCambia={(v) => impostaM("gomme", { km: v })} />
              <CampoMese etichetta="Quando" valore={m.gomme.data} onCambia={(v) => impostaM("gomme", { data: v })} />
            </>
          )}
          <CampoScelta etichetta="Stato delle gomme" valore={m.gomme.stato} onCambia={(v) => impostaM("gomme", { stato: v })} opzioni={ETICHETTE.gomme} />
        </fieldset>
        <fieldset className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <legend className="mb-2 pt-5 font-bold">Cambio olio</legend>
          <CampoNumero etichetta="A quanti km" unita="km" valore={m.olio.km} onCambia={(v) => impostaM("olio", { km: v })} />
          <CampoMese etichetta="Quando" valore={m.olio.data} onCambia={(v) => impostaM("olio", { data: v })} />
        </fieldset>
        <fieldset className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <legend className="mb-2 pt-5 font-bold">Prossima manutenzione prevista</legend>
          <CampoTesto etichetta="Cosa" valore={m.prossima.descrizione} onCambia={(v) => impostaM("prossima", { descrizione: v })} placeholder="Tagliando con cambio olio e filtri" />
          <CampoNumero etichetta="A quanti km" unita="km" valore={m.prossima.km} onCambia={(v) => impostaM("prossima", { km: v })} />
        </fieldset>

        <ListaInterventi
          voci={dati.altri_interventi ?? []}
          onCambia={(v) => imposta("altri_interventi", v)}
        />
        <ListaDanni
          presenti={dati.danni_presenti ?? null}
          danni={dati.danni ?? []}
          foto={foto}
          onPresenti={(v) => setDati((d) => ({ ...d, danni_presenti: v, danni: v === false ? [] : d.danni }))}
          onCambia={(v) => imposta("danni", v)}
        />
      </Blocco>

      <Blocco titolo="Foto" descrizione={`${foto.length} caricate, almeno 6 per pubblicare`} aperto={foto.length === 0}>
        <GestoreFoto autoId={auto.id} iniziali={foto} copertinaIniziale={auto.copertina_foto_id} onCambio={setFoto} />
      </Blocco>

      <Blocco titolo="Descrizione" descrizione="Il racconto dell'auto, con i fatti">
        <div>
          <Etichetta htmlFor="descrizione" nota="fatti invece di aggettivi: dove ha fatto i km, cosa hai rifatto">
            Descrizione
          </Etichetta>
          <textarea
            id="descrizione"
            rows={7}
            value={dati.descrizione ?? ""}
            onChange={(e) => imposta("descrizione", e.target.value || null)}
            className="campo min-h-40 resize-y leading-relaxed"
          />
        </div>
      </Blocco>

      <Blocco titolo="Carfax e garanzia">
        <CampoSiNo etichetta="Report Carfax disponibile" valore={dati.carfax_disponibile ?? false} onCambia={(v) => imposta("carfax_disponibile", v === true)} />
        {dati.carfax_disponibile && (
          <CampoTesto etichetta="Link al report" valore={dati.carfax_url ?? null} onCambia={(v) => imposta("carfax_url", v)} placeholder="https://…" />
        )}
        <div className="border-t border-border pt-5">
          <CampoSiNo etichetta="Garanzia" valore={dati.garanzia_attiva ?? false} onCambia={(v) => imposta("garanzia_attiva", v === true)} />
          {!garanziaConfermata && (
            <p className="mt-2 text-sm text-muted">
              La garanzia non compare sul sito finché i termini non sono confermati per scritto.
            </p>
          )}
          {dati.garanzia_attiva && (
            <div className="mt-4 grid gap-4">
              <CampoTesto etichetta="Durata" valore={dati.garanzia_durata ?? null} onCambia={(v) => imposta("garanzia_durata", v)} placeholder="12 mesi" />
              <CampoTesto etichetta="Cosa copre" valore={dati.garanzia_copertura ?? null} onCambia={(v) => imposta("garanzia_copertura", v)} />
            </div>
          )}
        </div>
      </Blocco>

      <form
        action={eliminaAuto.bind(null, auto.id)}
        onSubmit={(e) => {
          if (!window.confirm("Eliminare questa auto e tutte le sue foto? Non si può annullare.")) e.preventDefault();
        }}
        className="pt-4"
      >
        <button type="submit" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-error">
          <Trash2 aria-hidden="true" className="size-4" />
          Elimina questa auto
        </button>
      </form>

      {/* Stato del salvataggio, sempre visibile in basso */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/95 pb-[env(safe-area-inset-bottom)]">
        <div className="contenitore flex min-h-12 items-center gap-2 text-sm" role="status" aria-live="polite">
          {salvataggio.stato === "salvato" && (
            <>
              <CheckCircle2 aria-hidden="true" className="size-4 text-ok" />
              <span className="text-muted">Salvato {formatDataOra(salvataggio.alle)}</span>
            </>
          )}
          {salvataggio.stato === "in_corso" && <span className="text-muted">Salvataggio…</span>}
          {salvataggio.stato === "da_salvare" && <span className="text-muted">Modifiche da salvare…</span>}
          {salvataggio.stato === "errore" && (
            <>
              <AlertTriangle aria-hidden="true" className="size-4 text-error" />
              <span>Non salvato: {salvataggio.testo}</span>
              <button type="button" onClick={salvaSubito} className="ml-auto underline">
                Riprova
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ListaInterventi({
  voci,
  onCambia,
}: {
  voci: NonNullable<DatiSalvataggio["altri_interventi"]>;
  onCambia: (v: NonNullable<DatiSalvataggio["altri_interventi"]>) => void;
}) {
  const aggiorna = (i: number, parziale: Partial<(typeof voci)[number]>) =>
    onCambia(voci.map((v, k) => (k === i ? { ...v, ...parziale } : v)));
  return (
    <div className="border-t border-border pt-5">
      <p className="font-bold">Altri interventi</p>
      <p className="mt-1 text-sm text-muted">Anche i lavori fatti prima della vendita: lucidatura, verniciatura, riparazioni.</p>
      <ul className="mt-4 grid gap-4">
        {voci.map((v, i) => (
          <li key={i} className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
            <CampoTesto etichetta="Intervento" valore={v.descrizione || null} onCambia={(t) => aggiorna(i, { descrizione: t ?? "" })} />
            <CampoNumero etichetta="Km" unita="km" valore={v.km ?? null} onCambia={(n) => aggiorna(i, { km: n })} />
            <CampoMese etichetta="Quando" valore={v.data ?? null} onCambia={(d) => aggiorna(i, { data: d })} />
            <button
              type="button"
              onClick={() => onCambia(voci.filter((_, k) => k !== i))}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md px-3 text-sm text-muted hover:text-error"
              aria-label={`Togli l'intervento ${i + 1}`}
            >
              <Trash2 aria-hidden="true" className="size-4" />
              <span className="sm:sr-only">Togli</span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => onCambia([...voci, { descrizione: "", km: null, data: null }])}
        className="pulsante pulsante-secondario mt-3 min-h-11 text-sm"
      >
        <Plus aria-hidden="true" className="size-4" />
        Aggiungi intervento
      </button>
    </div>
  );
}

function ListaDanni({
  presenti,
  danni,
  foto,
  onPresenti,
  onCambia,
}: {
  presenti: boolean | null;
  danni: NonNullable<DatiSalvataggio["danni"]>;
  foto: FotoAdmin[];
  onPresenti: (v: boolean | null) => void;
  onCambia: (v: NonNullable<DatiSalvataggio["danni"]>) => void;
}) {
  const aggiorna = (i: number, parziale: Partial<(typeof danni)[number]>) =>
    onCambia(danni.map((d, k) => (k === i ? { ...d, ...parziale } : d)));
  return (
    <div className="border-t border-border pt-5">
      <CampoSiNo etichetta="Ci sono danni da dichiarare?" valore={presenti} onCambia={onPresenti} nota="se no, la scheda scrive “Nessun danno dichiarato”" />
      {presenti && (
        <>
          <ul className="mt-4 grid gap-4">
            {danni.map((d, i) => (
              <li key={i} className="grid gap-3 rounded-md border border-border p-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <CampoTesto etichetta="Zona" valore={d.zona || null} onCambia={(t) => aggiorna(i, { zona: t ?? "" })} placeholder="Tetto" />
                  <CampoSiNo etichetta="Riparato" valore={d.riparato ?? false} onCambia={(v) => aggiorna(i, { riparato: v === true })} />
                </div>
                <CampoTesto
                  etichetta="Descrizione"
                  valore={d.descrizione || null}
                  onCambia={(t) => aggiorna(i, { descrizione: t ?? "" })}
                  placeholder="Piccolo segno di grandine, visibile in controluce"
                />
                <div>
                  <Etichetta htmlFor={`danno-foto-${i}`} nota="la foto del danno, tra quelle caricate">
                    Foto
                  </Etichetta>
                  <select
                    id={`danno-foto-${i}`}
                    value={d.foto_id ?? ""}
                    onChange={(e) => aggiorna(i, { foto_id: e.target.value || null })}
                    className="campo"
                  >
                    <option value="">Nessuna</option>
                    {foto.map((f, k) => (
                      <option key={f.id} value={f.id}>
                        Foto {k + 1}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => onCambia(danni.filter((_, k) => k !== i))}
                  className="inline-flex min-h-11 items-center gap-1.5 justify-self-start text-sm text-muted hover:text-error"
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                  Togli questo danno
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => onCambia([...danni, { descrizione: "", zona: "", riparato: false, foto_id: null }])}
            className="pulsante pulsante-secondario mt-3 min-h-11 text-sm"
          >
            <Plus aria-hidden="true" className="size-4" />
            Aggiungi danno
          </button>
        </>
      )}
    </div>
  );
}
