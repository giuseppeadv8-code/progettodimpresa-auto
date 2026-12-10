import Image from "next/image";
import { Camera } from "lucide-react";
import { etichettaFoto } from "@/lib/auto/logica";
import type { Carrozzeria, Foto } from "@/lib/auto/types";
import { Silhouette } from "./Silhouette";

const ESTERNI_DX = new Set(["ant_dx", "frontale", "fianco_dx", "post_dx", "retro"]);
const ESTERNI_SX = new Set(["post_sx", "fianco_sx", "ant_sx"]);

/**
 * Foto 4:3 dell'auto. Se la foto vera non c'è ancora, mostra un segnaposto che dice
 * quale inquadratura dello standard manca (così chi carica sa cosa scattare).
 */
export function FotoAuto({
  foto,
  alt,
  carrozzeria,
  sizes,
  priority = false,
  className = "",
  mostraEtichetta = true,
  proporzione = "aspect-[4/3]",
}: {
  foto: Foto | null;
  alt: string;
  carrozzeria: Carrozzeria | null;
  sizes: string;
  priority?: boolean;
  className?: string;
  mostraEtichetta?: boolean;
  /** classi Tailwind dell'aspect ratio (default 4:3 dello standard foto) */
  proporzione?: string;
}) {
  if (foto?.url) {
    return (
      <div className={`relative ${proporzione} overflow-hidden bg-card ${className}`}>
        <Image
          src={foto.url}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          quality={priority ? 80 : 70}
          className="object-cover"
        />
      </div>
    );
  }

  const chiave = foto?.inquadratura ?? "ant_dx";
  const esterno = ESTERNI_DX.has(chiave) || ESTERNI_SX.has(chiave);
  return (
    <div
      className={`relative flex ${proporzione} flex-col items-center justify-center overflow-hidden bg-card ${className}`}
      role="img"
      aria-label={`${alt}: foto non ancora caricata`}
    >
      {/* linea d'orizzonte, come il fondale di uno studio fotografico: l'auto ci poggia sopra */}
      <div aria-hidden="true" className="absolute inset-x-0 top-[66%] h-px bg-border" />
      {esterno ? (
        <Silhouette
          carrozzeria={carrozzeria}
          specchiata={ESTERNI_SX.has(chiave)}
          className="absolute bottom-[33%] left-1/2 w-[62%] max-w-80 -translate-x-1/2 text-border-strong"
        />
      ) : (
        <Camera aria-hidden="true" strokeWidth={1.25} className="relative size-[18%] max-w-16 text-border-strong" />
      )}
      {mostraEtichetta && (
        <p className="absolute inset-x-0 bottom-0 px-3 pb-2.5 text-[0.6875rem] font-medium tracking-[0.2em] text-muted uppercase">
          Foto in arrivo{foto ? ` · ${etichettaFoto(foto)}` : ""}
        </p>
      )}
    </div>
  );
}
