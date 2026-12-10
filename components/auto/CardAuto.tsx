import Link from "next/link";
import { Wrench } from "lucide-react";
import { copertina, fattoInEvidenza, nomeBreve, prezzoRibassato } from "@/lib/auto/logica";
import { ETICHETTE, type Auto } from "@/lib/auto/types";
import { formatNumero, formatPrezzo } from "@/lib/format";
import { BadgeStato, EtichettaRibasso, PrezzoPrecedente } from "./Etichette";
import { FotoAuto } from "./FotoAuto";

/** Card della vetrina: tutte uguali, stessi dati nello stesso posto. */
export function CardAuto({ auto, priority = false }: { auto: Auto; priority?: boolean }) {
  const venduta = auto.stato === "venduta";
  const fatto = fattoInEvidenza(auto);
  const ribasso = !venduta && prezzoRibassato(auto);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface transition-colors duration-200 hover:border-border-strong">
      <div className="relative">
        <FotoAuto
          foto={copertina(auto)}
          alt={`${nomeBreve(auto)}, foto di copertina`}
          carrozzeria={auto.carrozzeria}
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          mostraEtichetta={false}
          className={venduta ? "opacity-50 grayscale" : ""}
        />
        <div className="absolute top-3 left-3">
          <BadgeStato stato={auto.stato} />
        </div>
        {ribasso && (
          <div className="absolute bottom-3 left-0">
            <EtichettaRibasso />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="text-lg leading-tight font-bold">
          <Link
            href={`/auto/${auto.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {nomeBreve(auto)}
          </Link>
        </h3>
        {auto.versione && <p className="mt-1 truncate text-sm text-muted">{auto.versione}</p>}

        <dl className="mt-4 grid grid-cols-[0.8fr_1fr_1.35fr] border-y border-border text-sm">
          <div className="py-2.5 pr-2">
            <dt className="etichetta text-[0.6875rem]">Anno</dt>
            <dd className="cifre mt-1 font-medium">{auto.immatricolazione_anno ?? "—"}</dd>
          </div>
          <div className="border-l border-border py-2.5 pl-3">
            <dt className="etichetta text-[0.6875rem]">Km</dt>
            <dd className="cifre mt-1 font-medium">{formatNumero(auto.km)}</dd>
          </div>
          <div className="border-l border-border py-2.5 pl-3">
            <dt className="etichetta text-[0.6875rem]">Motore</dt>
            <dd className="mt-1 truncate font-medium">
              {auto.alimentazione ? ETICHETTE.alimentazione[auto.alimentazione] : "—"}
              {auto.cambio === "automatico" ? ", aut." : ""}
            </dd>
          </div>
        </dl>

        <p className="mt-3 flex min-h-5 items-start gap-2 text-sm text-muted">
          {fatto && (
            <>
              <Wrench aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} />
              <span>{fatto}</span>
            </>
          )}
        </p>

        <div className="mt-auto flex items-baseline justify-between gap-3 pt-4">
          <p className={`cifre text-xl font-bold ${venduta ? "text-muted" : "text-prezzo"}`}>
            {venduta ? "Venduta" : formatPrezzo(auto.prezzo)}
          </p>
          {ribasso && auto.prezzo_precedente != null && <PrezzoPrecedente centesimi={auto.prezzo_precedente} />}
        </div>
      </div>
    </article>
  );
}
