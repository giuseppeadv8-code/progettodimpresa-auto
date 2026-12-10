import type { Carrozzeria } from "@/lib/auto/types";

/**
 * Profilo laterale a tratto, come in un disegno d'officina. Serve solo nei segnaposto
 * finché mancano le foto vere: non rappresenta l'auto in vendita.
 */
const PROFILI: Record<"hatch" | "berlina" | "wagon" | "suv", { corpo: string; vetri: string[]; ruote: [number, number, number, number] }> = {
  hatch: {
    corpo:
      "M8 62V46q2-6 10-8l16-16q4-4 12-4h66q8 0 16 6l22 14 32 4q10 2 12 10v10q0 2-4 2h-20a15 15 0 0 0-30 0H62a15 15 0 0 0-30 0H12q-4 0-4-2Z",
    vetri: ["M38 37 50 23h28v14Z", "M84 23h26q6 0 12 5l10 9H84Z"],
    ruote: [47, 155, 64, 12],
  },
  berlina: {
    corpo:
      "M6 60V48q2-6 14-8l24-2 18-16q4-3 12-3h44q8 0 14 5l16 13 36 4q10 2 12 11v8q0 4-4 4h-20a15 15 0 0 0-30 0H60a15 15 0 0 0-30 0H10q-4 0-4-4Z",
    vetri: ["M50 37 64 23h30v14Z", "M100 23h18q6 0 10 4l10 10h-38Z"],
    ruote: [45, 157, 64, 12],
  },
  wagon: {
    corpo:
      "M6 60V30q0-10 10-10l102-1q8 0 14 5l16 13 36 4q10 2 12 11v8q0 4-4 4h-20a15 15 0 0 0-30 0H60a15 15 0 0 0-30 0H10q-4 0-4-4Z",
    vetri: ["M14 37V26l36-1v12Z", "M56 25l38-1v13H56Z", "M100 24h18q6 0 10 4l10 9h-38Z"],
    ruote: [45, 157, 64, 12],
  },
  suv: {
    corpo:
      "M6 58V24q0-10 10-10l102-1q10 0 16 7l16 14 34 4q10 2 12 10v10q0 2-4 2h-20a16 16 0 0 0-32 0H62a16 16 0 0 0-32 0H10q-4 0-4-2Z",
    vetri: ["M14 32V21l38-1v12Z", "M58 20l38-1v13H58Z", "M102 19h18q6 0 10 5l8 8h-36Z"],
    ruote: [46, 156, 60, 13],
  },
};

/** Tracciati del profilo, riusati anche dall'anteprima per WhatsApp (Satori vuole SVG con misure esplicite). */
export function datiSilhouette(c: Carrozzeria | null) {
  return PROFILI[profiloPer(c)];
}

function profiloPer(c: Carrozzeria | null): keyof typeof PROFILI {
  switch (c) {
    case "city_car":
    case "coupe":
    case "cabrio":
      return "hatch";
    case "station_wagon":
    case "monovolume":
    case "commerciale":
      return "wagon";
    case "suv":
      return "suv";
    default:
      return "berlina";
  }
}

export function Silhouette({
  carrozzeria,
  specchiata = false,
  className,
}: {
  carrozzeria: Carrozzeria | null;
  specchiata?: boolean;
  className?: string;
}) {
  const p = PROFILI[profiloPer(carrozzeria)];
  const [x1, x2, cy, r] = p.ruote;
  return (
    <svg
      viewBox="0 0 202 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      style={specchiata ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d={p.corpo} />
      {p.vetri.map((d) => (
        <path key={d} d={d} opacity="0.6" />
      ))}
      <circle cx={x1} cy={cy} r={r} />
      <circle cx={x2} cy={cy} r={r} />
      <circle cx={x1} cy={cy} r={r * 0.45} opacity="0.6" />
      <circle cx={x2} cy={cy} r={r * 0.45} opacity="0.6" />
    </svg>
  );
}
