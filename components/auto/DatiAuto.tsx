import { ETICHETTE, type Auto } from "@/lib/auto/types";
import {
  formatImmatricolazione,
  formatKm,
  formatNumero,
  formatPotenza,
} from "@/lib/format";

/** Dati in evidenza chiesti da Alessio (riunione 18:07), più i facoltativi se compilati. */
export function DatiInEvidenza({ auto }: { auto: Auto }) {
  const principali: [string, string][] = [
    ["Chilometri", formatKm(auto.km)],
    ["Immatricolazione", formatImmatricolazione(auto.immatricolazione_mese, auto.immatricolazione_anno)],
    ["Alimentazione", auto.alimentazione ? ETICHETTE.alimentazione[auto.alimentazione] : "—"],
    ["Cambio", auto.cambio ? ETICHETTE.cambio[auto.cambio] : "—"],
    ["Potenza", formatPotenza(auto.potenza_kw, auto.potenza_cv)],
    ["Carrozzeria", auto.carrozzeria ? ETICHETTE.carrozzeria[auto.carrozzeria] : "—"],
    ["Trazione", auto.trazione ? ETICHETTE.trazione[auto.trazione] : "—"],
    ["Classe", auto.classe ? ETICHETTE.classe[auto.classe] : "—"],
    ["Posti", auto.posti != null ? String(auto.posti) : "—"],
    ["Condizioni", auto.condizioni ? ETICHETTE.condizioni[auto.condizioni] : "—"],
  ];
  const extra: [string, string][] = [];
  if (auto.colore) extra.push(["Colore", auto.colore]);
  if (auto.porte != null) extra.push(["Porte", String(auto.porte)]);
  if (auto.cilindrata != null) extra.push(["Cilindrata", `${formatNumero(auto.cilindrata)} cm³`]);
  if (auto.proprietari != null) extra.push(["Proprietari precedenti", String(auto.proprietari)]);
  if (auto.neopatentati != null) extra.push(["Neopatentati", auto.neopatentati ? "Sì, si può guidare" : "No"]);

  return (
    <dl className="grid grid-cols-2 border-t border-l border-border sm:grid-cols-3 lg:grid-cols-4">
      {[...principali, ...extra].map(([k, v]) => (
        <div key={k} className="border-r border-b border-border px-3.5 py-3">
          <dt className="etichetta text-[0.6875rem]">{k}</dt>
          <dd className="cifre mt-1 font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Danni({ auto, nome }: { auto: Auto; nome: string }) {
  if (auto.danni.length === 0) {
    return (
      <p className="rounded-md border border-border bg-surface px-4 py-3 font-medium">
        Nessun danno dichiarato.
      </p>
    );
  }
  return (
    <ul className="grid gap-3">
      {auto.danni.map((d, i) => (
        <li key={`${d.zona}-${i}`} className="rounded-md border border-border bg-surface px-4 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="font-bold">{d.zona || "Danno"}</p>
            <span
              className={`rounded-sm px-2 py-0.5 text-xs font-bold ${d.riparato ? "bg-card text-text" : "border border-accent-testo text-accent-testo"}`}
            >
              {d.riparato ? "Riparato" : "Non riparato"}
            </span>
          </div>
          <p className="mt-1 leading-relaxed text-muted">{d.descrizione}</p>
          {d.foto_id && (
            <p className="mt-1 text-sm text-muted">
              La foto è nella galleria di {nome}, tra i dettagli in fondo.
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
