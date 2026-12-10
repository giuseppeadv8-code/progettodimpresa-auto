import { formatPrezzo } from "@/lib/format";
import type { Stato } from "@/lib/auto/types";

/** Stato sulla foto: solo prenotata e venduta (disponibile è la normalità e non serve dirlo). */
export function BadgeStato({ stato }: { stato: Stato }) {
  if (stato === "prenotata") {
    return (
      <span className="inline-flex items-center rounded-sm border border-accent-testo bg-bg px-2 py-1 text-xs font-bold text-accent-testo">
        Prenotata
      </span>
    );
  }
  if (stato === "venduta") {
    return (
      <span className="inline-flex items-center rounded-sm bg-sold px-2 py-1 text-xs font-bold text-bianco">
        Venduta
      </span>
    );
  }
  if (stato === "bozza") {
    return (
      <span className="inline-flex items-center rounded-sm border border-border-strong bg-bg px-2 py-1 text-xs font-bold text-muted">
        Bozza
      </span>
    );
  }
  return null;
}

/** "Prezzo ribassato": l'unico posto dove torna il taglio diagonale della P. */
export function EtichettaRibasso() {
  return (
    <span className="taglio-p inline-flex items-center bg-accent py-1 pl-2 text-xs font-bold text-nero">
      Prezzo ribassato
    </span>
  );
}

export function PrezzoPrecedente({ centesimi }: { centesimi: number }) {
  return (
    <span className="cifre text-sm text-muted line-through decoration-1">
      <span className="sr-only">Prima: </span>
      {formatPrezzo(centesimi)}
    </span>
  );
}
