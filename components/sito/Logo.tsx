import Image from "next/image";
import Link from "next/link";
import { AZIENDA } from "@/lib/azienda";
import simbolo from "@/public/brand/simbolo-p.png";

/**
 * Header: simbolo P ritagliato dal PNG ufficiale + scritta in testo (brand-guidelines: finché manca l'SVG).
 * La P non si ridisegna.
 */
export function Logo({ compatto = false }: { compatto?: boolean }) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-3 rounded-sm py-1"
      aria-label={`${AZIENDA.marchio}, ${AZIENDA.sottotitolo}: torna alla home`}
    >
      <Image src={simbolo} alt="" priority className="h-9 w-auto" sizes="36px" />
      <span className="flex flex-col leading-none">
        <span translate="no" className="text-[1.0625rem] font-bold tracking-[-0.01em] text-text">{AZIENDA.marchio}</span>
        {!compatto && (
          <span className="mt-1.5 text-[0.6875rem] font-medium tracking-[0.2em] text-accent-testo">
            {AZIENDA.sottotitolo}
          </span>
        )}
      </span>
    </Link>
  );
}
