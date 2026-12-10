import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { AccessoNegato, IntestazioneAdmin } from "@/components/admin/Guscio";
import { BadgeStato } from "@/components/auto/Etichette";
import { FotoAuto } from "@/components/auto/FotoAuto";
import { creaBozza } from "./azioni";
import { accessoCorrente, elencoAutoAdmin } from "@/lib/admin/dati";
import { copertina, nomeBreve } from "@/lib/auto/logica";
import { ETICHETTE, STATI } from "@/lib/auto/types";
import { formatData, formatKm, formatPrezzo } from "@/lib/format";

export const metadata: Metadata = { title: "Auto" };

export default function PaginaAdmin() {
  return (
    <Suspense fallback={<p className="contenitore py-10 text-muted">Carico…</p>}>
      <ElencoAuto />
    </Suspense>
  );
}

async function ElencoAuto() {
  const accesso = await accessoCorrente();
  if (accesso.stato !== "admin") return <AccessoNegato accesso={accesso} />;
  const auto = await elencoAutoAdmin();
  const conteggi = Object.fromEntries(STATI.map((s) => [s, auto.filter((a) => a.stato === s).length]));

  return (
    <>
      <IntestazioneAdmin attiva="auto" />
      <main className="contenitore py-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-[-0.02em]">Le tue auto</h1>
          <form action={creaBozza}>
            <button type="submit" className="pulsante pulsante-primario min-h-11 px-4">
              <Plus aria-hidden="true" className="size-4" strokeWidth={2.5} />
              Nuova auto
            </button>
          </form>
        </div>
        <p className="cifre mt-2 text-sm text-muted">
          {STATI.map((s) => `${conteggi[s]} ${ETICHETTE.stato[s].toLowerCase()}`).join(", ")}
        </p>

        {auto.length === 0 ? (
          <div className="mt-8 rounded-lg border border-dashed border-border-strong p-8 text-center">
            <p className="font-bold">Non hai ancora caricato nessuna auto.</p>
            <p className="mt-2 text-muted">Tocca “Nuova auto”: compili la scheda e carichi le foto dal telefono.</p>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {auto.map((a) => (
              <li key={a.id}>
                <Link href={`/admin/auto/${a.id}`} className="flex items-center gap-4 py-3 hover:bg-surface">
                  <div className="w-24 shrink-0 overflow-hidden rounded-sm sm:w-32">
                    <FotoAuto
                      foto={copertina(a)}
                      alt=""
                      carrozzeria={a.carrozzeria}
                      sizes="128px"
                      mostraEtichetta={false}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-bold">{a.marca || a.modello ? nomeBreve(a) : "Auto senza nome"}</p>
                      {a.stato !== "disponibile" ? (
                        <BadgeStato stato={a.stato} />
                      ) : (
                        <span className="rounded-sm bg-ok/15 px-2 py-0.5 text-xs font-bold text-ok">Disponibile</span>
                      )}
                    </div>
                    <p className="cifre mt-1 text-sm text-muted">
                      {[a.prezzo != null ? formatPrezzo(a.prezzo) : null, a.km != null ? formatKm(a.km) : null, `${a.foto.length} foto`]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">Aggiornata il {formatData(a.aggiornata_il)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
