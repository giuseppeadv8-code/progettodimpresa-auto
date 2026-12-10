"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { aggiornaProvenienza, leggiProvenienzaSalvata, salvaProvenienza } from "@/lib/lead/provenienza";

/** Registra pagina d'ingresso, referrer e UTM della visita (sessionStorage). Nessun cookie. */
export function TracciaVisita() {
  const pathname = usePathname();
  const params = useSearchParams();

  useEffect(() => {
    const search = params.toString() ? `?${params.toString()}` : "";
    const prima = leggiProvenienzaSalvata();
    const dopo = aggiornaProvenienza(prima, { pathname, search }, document.referrer, window.location.host);
    if (dopo !== prima) salvaProvenienza(dopo);
  }, [pathname, params]);

  return null;
}
