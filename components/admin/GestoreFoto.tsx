"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Camera, GripVertical, ImagePlus, Star, Trash2 } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { eliminaFoto, impostaCopertina, registraFoto, riordinaFoto } from "@/app/admin/azioni";
import { preparaFoto } from "@/lib/admin/prepara-foto";
import { STANDARD_FOTO } from "@/lib/auto/types";
import { supabaseBrowser } from "@/lib/supabase/browser";

export interface FotoAdmin {
  id: string;
  url: string | null;
  inquadratura: string | null;
}

function etichettaPosizione(i: number) {
  return STANDARD_FOTO[i]?.etichetta ?? "Foto extra";
}

/**
 * Foto dal telefono: più foto insieme, ridotte a 2000 px in WebP prima di partire,
 * ordine trascinando (tieni premuto), stella per la copertina. Le caselle vuote dicono
 * quale inquadratura dello standard manca.
 */
export function GestoreFoto({
  autoId,
  iniziali,
  copertinaIniziale,
  onCambio,
}: {
  autoId: string;
  iniziali: FotoAdmin[];
  copertinaIniziale: string | null;
  onCambio?: (foto: FotoAdmin[]) => void;
}) {
  const [foto, setFoto] = useState(iniziali);
  const [copertina, setCopertina] = useState<string | null>(copertinaIniziale ?? iniziali[0]?.id ?? null);
  const [avanzamento, setAvanzamento] = useState<{ fatte: number; totale: number } | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  const sensori = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function aggiorna(nuove: FotoAdmin[]) {
    setFoto(nuove);
    onCambio?.(nuove);
  }

  async function carica(files: FileList | null) {
    if (!files?.length) return;
    setErrore(null);
    const lista = Array.from(files).filter((f) => f.type.startsWith("image/") || f.name.match(/\.(heic|heif)$/i));
    setAvanzamento({ fatte: 0, totale: lista.length });
    const db = supabaseBrowser();
    let attuali = foto;
    for (const [i, file] of lista.entries()) {
      try {
        const p = await preparaFoto(file);
        const percorso = `${autoId}/${crypto.randomUUID()}.${p.estensione}`;
        const { error } = await db.storage.from("foto-auto").upload(percorso, p.blob, {
          contentType: p.blob.type,
          cacheControl: "31536000",
          upsert: false,
        });
        if (error) throw new Error(error.message);
        const riga = await registraFoto(autoId, { percorso, larghezza: p.larghezza, altezza: p.altezza });
        const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/foto-auto/${riga.percorso}`;
        attuali = [...attuali, { id: riga.id as string, url, inquadratura: riga.inquadratura as string | null }];
        aggiorna(attuali);
        if (attuali.length === 1) setCopertina(riga.id as string);
      } catch (e) {
        setErrore(`Una foto non è stata caricata (${file.name}): ${e instanceof Error ? e.message : "errore"}. Riprova.`);
      }
      setAvanzamento({ fatte: i + 1, totale: lista.length });
    }
    setAvanzamento(null);
    if (input.current) input.current.value = "";
  }

  function suFineTrascinamento(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const da = foto.findIndex((f) => f.id === active.id);
    const a = foto.findIndex((f) => f.id === over.id);
    const nuove = arrayMove(foto, da, a);
    aggiorna(nuove);
    startTransition(async () => {
      const r = await riordinaFoto(autoId, nuove.map((f) => f.id));
      if (!r.ok) setErrore(r.errore);
    });
  }

  function sceltaCopertina(id: string) {
    setCopertina(id);
    startTransition(async () => {
      const r = await impostaCopertina(autoId, id);
      if (!r.ok) setErrore(r.errore);
    });
  }

  function elimina(id: string) {
    if (!window.confirm("Eliminare questa foto?")) return;
    const nuove = foto.filter((f) => f.id !== id);
    aggiorna(nuove);
    if (copertina === id) setCopertina(nuove[0]?.id ?? null);
    startTransition(async () => {
      const r = await eliminaFoto(autoId, id);
      if (!r.ok) setErrore(r.errore);
    });
  }

  const caselleVuote = Math.max(0, STANDARD_FOTO.length - foto.length);

  return (
    <div>
      <p className="text-sm leading-relaxed text-muted">
        Scatta in orizzontale, auto pulita, luce naturale. Segui l&apos;ordine delle caselle: la prima è la copertina
        (3/4 anteriore destro). Tieni premuta una foto per spostarla.
      </p>

      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        id={`foto-${autoId}`}
        onChange={(e) => carica(e.target.files)}
        disabled={avanzamento != null}
      />
      <label
        htmlFor={`foto-${autoId}`}
        className={`pulsante pulsante-primario mt-4 w-full cursor-pointer ${avanzamento ? "pointer-events-none opacity-60" : ""}`}
      >
        <ImagePlus aria-hidden="true" className="size-5" />
        {avanzamento ? `Carico ${avanzamento.fatte + 1} di ${avanzamento.totale}…` : "Aggiungi foto"}
      </label>
      {avanzamento && (
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={avanzamento.totale}
          aria-valuenow={avanzamento.fatte}
          aria-label="Caricamento foto"
          className="mt-2 h-1 overflow-hidden rounded-full bg-card"
        >
          <div className="h-full bg-accent transition-[width]" style={{ width: `${(avanzamento.fatte / avanzamento.totale) * 100}%` }} />
        </div>
      )}
      {errore && (
        <p role="alert" className="mt-3 text-sm text-error">
          {errore}
        </p>
      )}

      <DndContext sensors={sensori} collisionDetection={closestCenter} onDragEnd={suFineTrascinamento}>
        <SortableContext items={foto.map((f) => f.id)} strategy={rectSortingStrategy}>
          <ol className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {foto.map((f, i) => (
              <CasellaFoto
                key={f.id}
                foto={f}
                posizione={i}
                copertina={f.id === copertina}
                onCopertina={() => sceltaCopertina(f.id)}
                onElimina={() => elimina(f.id)}
              />
            ))}
            {Array.from({ length: caselleVuote }, (_, k) => {
              const i = foto.length + k;
              return (
                <li key={`vuota-${i}`}>
                  <label
                    htmlFor={`foto-${autoId}`}
                    className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-border-strong p-2 text-center text-muted hover:border-muted hover:text-text"
                  >
                    <Camera aria-hidden="true" className="size-5" />
                    <span className="text-xs leading-tight">{etichettaPosizione(i)}</span>
                  </label>
                  <p className="cifre mt-1 text-xs text-muted">{i + 1}</p>
                </li>
              );
            })}
          </ol>
        </SortableContext>
      </DndContext>
      <p className="mt-3 text-xs text-muted">
        Dopo le 15 dello standard puoi aggiungere foto extra (dettagli, danni). Servono almeno 6 foto per pubblicare.
      </p>
    </div>
  );
}

function CasellaFoto({
  foto,
  posizione,
  copertina,
  onCopertina,
  onElimina,
}: {
  foto: FotoAdmin;
  posizione: number;
  copertina: boolean;
  onCopertina: () => void;
  onElimina: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: foto.id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`relative ${isDragging ? "z-10 opacity-80" : ""}`}
    >
      <div
        className={`relative aspect-[4/3] touch-none overflow-hidden rounded-md border-2 bg-card ${copertina ? "border-accent-testo" : "border-transparent"}`}
        {...attributes}
        {...listeners}
        aria-label={`Foto ${posizione + 1}, ${etichettaPosizione(posizione)}. Trascina per spostarla.`}
      >
        {foto.url && (
          // Anteprima già ridotta (2000 px WebP) dallo storage: qui niente ottimizzazione di next/image.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={foto.url} alt="" width={400} height={300} className="size-full object-cover" loading="lazy" draggable={false} />
        )}
        <GripVertical aria-hidden="true" className="absolute top-1.5 left-1.5 size-4 text-text drop-shadow" />
      </div>
      <div className="mt-1 flex items-center gap-1">
        <p className="min-w-0 flex-1 truncate text-xs">
          <span className="cifre text-muted">{posizione + 1}</span> {etichettaPosizione(posizione)}
        </p>
        <button
          type="button"
          onClick={onCopertina}
          aria-pressed={copertina}
          aria-label={copertina ? "È la copertina" : "Usa come copertina"}
          className={`inline-flex size-9 items-center justify-center rounded-sm ${copertina ? "text-accent-testo" : "text-muted hover:text-text"}`}
        >
          <Star aria-hidden="true" className="size-4" fill={copertina ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          onClick={onElimina}
          aria-label="Elimina foto"
          className="inline-flex size-9 items-center justify-center rounded-sm text-muted hover:text-error"
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </button>
      </div>
    </li>
  );
}
