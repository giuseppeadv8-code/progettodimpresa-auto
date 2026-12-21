"use client";

import Link from "next/link";
import { useEffect, useRef, type ComponentProps } from "react";

/**
 * Link con l'effetto "avvio motore" (Giuseppe 21/12/2026, ripreso dall'accensione del PlugButton di movin.design):
 * la spia del cruscotto sfarfalla e si accende, il pulsante ha uno scossone come il motore che parte
 * e una linea di luce fa il giro del bordo come la lancetta del contagiri. Gli stili sono in app/globals.css
 * (blocco .avvio-motore).
 *
 * Parte una volta poco dopo l'apertura (così si vede anche da telefono) e di nuovo al passaggio del mouse
 * o al focus. Il clic apre subito la pagina: l'animazione non lo ritarda. Con il movimento ridotto non parte
 * e la spia è già accesa.
 */
const RITARDO_APERTURA = 700;

function avvia(el: HTMLElement | null) {
  if (!el || el.hasAttribute("data-avvio")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.setAttribute("data-acceso", "");
  el.setAttribute("data-avvio", "");
}

export function LinkAvvio({
  className,
  children,
  onPointerEnter,
  onFocus,
  ...props
}: ComponentProps<typeof Link> & { className?: string }) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => avvia(ref.current), RITARDO_APERTURA);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <Link
      {...props}
      ref={ref}
      className={`avvio-motore ${className ?? ""}`}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") avvia(e.currentTarget);
        onPointerEnter?.(e);
      }}
      onFocus={(e) => {
        avvia(e.currentTarget);
        onFocus?.(e);
      }}
      onAnimationEnd={(e) => {
        // Finito il giro del contagiri il motore resta acceso: si toglie solo l'animazione.
        if (e.animationName === "avvio-giro") e.currentTarget.removeAttribute("data-avvio");
      }}
    >
      <span className="avvio-motore__bordo" aria-hidden="true" />
      <span className="avvio-motore__spia" aria-hidden="true">
        <span className="avvio-motore__luce" />
      </span>
      {children}
    </Link>
  );
}
