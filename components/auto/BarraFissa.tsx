"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Barra fissa in basso sulla scheda auto (solo telefono).
 * Compare solo quando il riquadro con prezzo e contatti (`idRiquadro`) non è sullo schermo:
 * così non ci sono mai due pulsanti gialli visibili insieme.
 */
export function BarraFissa({ idRiquadro, children }: { idRiquadro: string; children: ReactNode }) {
  const [visibile, setVisibile] = useState(false);

  useEffect(() => {
    // Il riquadro è nella stessa pagina della barra, quindi c'è sempre.
    const riquadro = document.getElementById(idRiquadro);
    if (!riquadro) return;
    const osservatore = new IntersectionObserver(([voce]) => setVisibile(!voce.isIntersecting));
    osservatore.observe(riquadro);
    return () => osservatore.disconnect();
  }, [idRiquadro]);

  return (
    <div
      inert={!visibile}
      aria-hidden={!visibile}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg pb-[env(safe-area-inset-bottom)] transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none lg:hidden ${
        visibile ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
      }`}
    >
      {children}
    </div>
  );
}
