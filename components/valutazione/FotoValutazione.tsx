"use client";

import { Camera, Check, LoaderCircle, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { preparaFoto } from "@/lib/admin/prepara-foto";
import { CASELLE_FOTO, LATO_FOTO_VALUTAZIONE, type ChiaveCasella } from "@/lib/valutazione/costanti";

type StatoCasella =
  | { stato: "vuota" }
  | { stato: "caricamento"; anteprima: string }
  | { stato: "fatta"; anteprima: string }
  | { stato: "errore"; anteprima: string | null; messaggio: string };

export interface StatoFoto {
  caricate: ChiaveCasella[];
  inCorso: boolean;
}

/**
 * Caselle foto guidate: ogni foto si riduce a 1600 px nel telefono e parte subito.
 * I caricamenti vanno in fila: il primo crea la bozza firmata, i successivi la riusano.
 * bozza e token finiscono in campi nascosti del form; i file non passano dalla server action.
 */
export function FotoValutazione({
  errore,
  onCambio,
}: {
  errore?: string;
  onCambio: (s: StatoFoto) => void;
}) {
  const [caselle, setCaselle] = useState<Partial<Record<ChiaveCasella, StatoCasella>>>({});
  const [bozza, setBozza] = useState<{ bozza: string; token: string } | null>(null);
  const bozzaRef = useRef<{ bozza: string; token: string } | null>(null);
  const fila = useRef<Promise<void>>(Promise.resolve());
  const anteprime = useRef(new Set<string>());

  useEffect(() => {
    const urls = anteprime.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  useEffect(() => {
    const stati = Object.entries(caselle) as [ChiaveCasella, StatoCasella][];
    onCambio({
      caricate: stati.filter(([, s]) => s.stato === "fatta").map(([k]) => k),
      inCorso: stati.some(([, s]) => s.stato === "caricamento"),
    });
  }, [caselle, onCambio]);

  function imposta(chiave: ChiaveCasella, s: StatoCasella) {
    setCaselle((prec) => ({ ...prec, [chiave]: s }));
  }

  function scegli(chiave: ChiaveCasella, file: File | undefined) {
    if (!file) return;
    fila.current = fila.current.then(() => carica(chiave, file));
  }

  async function carica(chiave: ChiaveCasella, file: File) {
    let anteprima: string | null = null;
    try {
      const pronta = await preparaFoto(file, LATO_FOTO_VALUTAZIONE);
      anteprima = URL.createObjectURL(pronta.blob);
      anteprime.current.add(anteprima);
      imposta(chiave, { stato: "caricamento", anteprima });

      const fd = new FormData();
      fd.set("casella", chiave);
      fd.set("foto", pronta.blob, `${chiave}.${pronta.estensione}`);
      if (bozzaRef.current) {
        fd.set("bozza", bozzaRef.current.bozza);
        fd.set("token", bozzaRef.current.token);
      }
      const res = await fetch("/api/valutazione/foto", { method: "POST", body: fd });
      const json = (await res.json().catch(() => ({}))) as { bozza?: string; token?: string; errore?: string };
      if (!res.ok || !json.bozza || !json.token) throw new Error(json.errore ?? "Caricamento non riuscito: riprova");
      if (!bozzaRef.current) {
        bozzaRef.current = { bozza: json.bozza, token: json.token };
        setBozza(bozzaRef.current);
      }
      imposta(chiave, { stato: "fatta", anteprima });
    } catch (e) {
      const messaggio =
        e instanceof Error && e.message && !/createImageBitmap|decode/i.test(e.message)
          ? e.message
          : "Questa foto non si apre: scegline un'altra in JPEG";
      imposta(chiave, { stato: "errore", anteprima, messaggio });
    }
  }

  async function togli(chiave: ChiaveCasella) {
    imposta(chiave, { stato: "vuota" });
    const b = bozzaRef.current;
    if (!b) return;
    const q = new URLSearchParams({ bozza: b.bozza, token: b.token, casella: chiave });
    await fetch(`/api/valutazione/foto?${q}`, { method: "DELETE" }).catch(() => undefined);
  }

  const obbligatorie = CASELLE_FOTO.filter((c) => c.obbligatoria);
  const facoltative = CASELLE_FOTO.filter((c) => !c.obbligatoria);
  const fatte = obbligatorie.filter((c) => caselle[c.chiave]?.stato === "fatta").length;

  return (
    <div>
      <input type="hidden" name="bozza" value={bozza?.bozza ?? ""} />
      <input type="hidden" name="bozza_token" value={bozza?.token ?? ""} />

      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[0.9375rem] font-bold">Le quattro obbligatorie</h3>
        <p className="cifre text-sm text-muted" aria-live="polite">
          {fatte} di {obbligatorie.length}
        </p>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {obbligatorie.map((c) => (
          <Casella key={c.chiave} casella={c} stato={caselle[c.chiave]} onScegli={scegli} onTogli={togli} />
        ))}
      </ul>
      {errore && (
        <p id="foto-err" className="mt-3 text-sm text-error">
          {errore}
        </p>
      )}

      <h3 className="mt-8 text-[0.9375rem] font-bold">Se vuoi, aggiungi anche</h3>
      <p className="mt-1 text-sm text-muted">Più foto vediamo, più la stima si avvicina al vero. Un danno mostrato pesa meno di uno scoperto dopo.</p>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
        {facoltative.map((c) => (
          <Casella key={c.chiave} casella={c} stato={caselle[c.chiave]} onScegli={scegli} onTogli={togli} piccola />
        ))}
      </ul>
    </div>
  );
}

function Casella({
  casella,
  stato,
  onScegli,
  onTogli,
  piccola = false,
}: {
  casella: (typeof CASELLE_FOTO)[number];
  stato: StatoCasella | undefined;
  onScegli: (k: ChiaveCasella, f: File | undefined) => void;
  onTogli: (k: ChiaveCasella) => void;
  piccola?: boolean;
}) {
  const s = stato ?? { stato: "vuota" as const };
  const anteprima = s.stato === "vuota" ? null : s.anteprima;
  const idInput = `foto-${casella.chiave}`;

  return (
    <li className="min-w-0">
      <div
        className={`relative aspect-[4/3] overflow-hidden rounded-lg border bg-card ${
          s.stato === "errore" ? "border-error" : s.stato === "fatta" ? "border-border-strong" : "border-border"
        }`}
      >
        <input
          id={idInput}
          type="file"
          accept="image/*"
          className="peer sr-only"
          onChange={(e) => {
            onScegli(casella.chiave, e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <label
          htmlFor={idInput}
          className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg p-2 text-center transition-colors duration-150 hover:bg-surface peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-accent-testo"
        >
          {anteprima ? (
            // eslint-disable-next-line @next/next/no-img-element -- anteprima locale (blob:), non passa da next/image
            <img src={anteprima} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <>
              <Camera aria-hidden="true" className={`${piccola ? "size-5" : "size-6"} text-muted`} strokeWidth={1.5} />
              <span className="text-sm font-medium leading-tight">{casella.etichetta}</span>
              {!piccola && <span className="text-xs leading-snug text-muted">{casella.aiuto}</span>}
            </>
          )}
          <span className="sr-only">
            {anteprima ? `Cambia la foto: ${casella.etichetta}` : `Scegli la foto: ${casella.etichetta}`}
          </span>
        </label>

        {anteprima && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-nero/85 px-2.5 py-1.5 text-xs font-medium text-bianco">
            {s.stato === "caricamento" && <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin motion-reduce:animate-none" />}
            {s.stato === "fatta" && <Check aria-hidden="true" className="size-3.5 text-ok" />}
            {s.stato === "errore" && <RotateCcw aria-hidden="true" className="size-3.5 text-error" />}
            <span className="truncate">{casella.etichetta}</span>
          </div>
        )}

        {s.stato === "fatta" && (
          <button
            type="button"
            onClick={() => onTogli(casella.chiave)}
            className="absolute top-1.5 right-1.5 inline-flex size-9 items-center justify-center rounded-md bg-nero/85 text-bianco hover:bg-nero"
            aria-label={`Togli la foto: ${casella.etichetta}`}
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {s.stato === "caricamento" ? `Carico ${casella.etichetta}` : s.stato === "fatta" ? `${casella.etichetta} caricata` : ""}
      </p>
      {s.stato === "errore" && <p className="mt-1.5 text-[0.8125rem] leading-snug text-error">{s.messaggio}</p>}
    </li>
  );
}
