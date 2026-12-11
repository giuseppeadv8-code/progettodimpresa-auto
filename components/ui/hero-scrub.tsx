"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Hero a scorrimento della home: adattata l'11/12/2026 dal componente "hero-scrub" scelto da Giuseppe.
 * - Al posto dei 300 fotogrammi c'è una sola foto fissa, che non è un'auto in vendita: col 4G pesa come una foto sola.
 * - Niente GSAP: lo script scrive solo due variabili CSS e tutto il resto lo fa il CSS (`.hero-scrub` in globals.css).
 *   --e1: la foto passa da riquadro a tutto schermo e le due parole escono ai lati.
 *   --e2: compare il titolo sopra la foto.
 * - Alla fine la foto non torna piccola: resta a tutto schermo e scende con il taglio diagonale nella sezione sotto.
 * - Con "movimento ridotto" la hero è ferma, già a tutto schermo e con il titolo visibile.
 */
export function HeroScrub({
  src,
  parolaSopra,
  parolaSotto,
  titoloId,
  children,
}: {
  src: string;
  /** Le due parole grandi sopra e sotto la foto. Sono decorative: il titolo vero è in `children`. */
  parolaSopra: string;
  parolaSotto: string;
  titoloId: string;
  /** Testo che compare sopra la foto a tutto schermo: due blocchi, il titolo e le azioni. */
  children: ReactNode;
}) {
  const sezione = useRef<HTMLElement>(null);
  const palco = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = sezione.current;
    const p = palco.current;
    if (!s || !p) return;
    const ridotto = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const aggiorna = () => {
      frame = 0;
      if (ridotto.matches) {
        s.dataset.dentro = "";
        return;
      }
      // Avanzamento da 0 (la sezione tocca il bordo alto) a 1 (il palco sta per scorrere via).
      const corsa = s.offsetHeight - p.offsetHeight;
      const avanzamento = corsa > 0 ? limita(-s.getBoundingClientRect().top / corsa) : 1;
      const e1 = entraEsce(limita(avanzamento / 0.5));
      const e2 = esce(limita((avanzamento - 0.42) / 0.26));
      s.style.setProperty("--e1", e1.toFixed(4));
      s.style.setProperty("--e2", e2.toFixed(4));
      if (e2 > 0.5) s.dataset.dentro = "";
      else delete s.dataset.dentro;
    };
    const pianifica = () => {
      if (!frame) frame = requestAnimationFrame(aggiorna);
    };

    aggiorna();
    window.addEventListener("scroll", pianifica, { passive: true });
    window.addEventListener("resize", pianifica);
    ridotto.addEventListener("change", pianifica);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", pianifica);
      window.removeEventListener("resize", pianifica);
      ridotto.removeEventListener("change", pianifica);
    };
  }, []);

  return (
    <section ref={sezione} aria-labelledby={titoloId} className="hero-scrub relative">
      <div ref={palco} className="hero-scrub-palco taglio-sezione overflow-hidden bg-surface">
        <div aria-hidden="true" className="hero-scrub-foto absolute inset-0">
          <div className="hero-scrub-zoom absolute inset-0">
            <Image
              src={src}
              alt=""
              fill
              priority
              // Su telefono la foto (16:10) copre uno schermo verticale: è larga 1,6 volte l'altezza.
              sizes="(orientation: portrait) 160vh, 100vw"
              quality={80}
              className="object-cover object-[74%_60%] landscape:object-[50%_58%]"
            />
          </div>
          {/* Sfumature solo per leggere il testo. Telefono: dall'alto (titolo) e dal basso (pulsanti). Desktop: da sinistra */}
          <div className="hero-scrub-velo pointer-events-none absolute inset-0 bg-linear-to-b from-bg/95 via-bg/80 via-45% to-transparent to-65% lg:hidden" />
          <div className="hero-scrub-velo pointer-events-none absolute inset-0 bg-linear-to-t from-bg/90 via-bg/35 via-25% to-transparent to-45% lg:from-bg/50 lg:via-transparent lg:via-30%" />
          <div className="hero-scrub-velo pointer-events-none absolute inset-0 hidden bg-linear-to-r from-bg/90 via-bg/70 via-40% to-transparent to-75% lg:block" />
        </div>

        <p aria-hidden="true" data-lato="sopra" className="hero-scrub-parola text-bianco">
          {parolaSopra}
        </p>
        <p aria-hidden="true" data-lato="sotto" className="hero-scrub-parola text-bianco">
          {parolaSotto}
        </p>

        {/* Telefono: il primo figlio (titolo) sta in alto sotto l'intestazione, il secondo (pulsanti) in basso.
            Desktop: tutto insieme in basso a sinistra. */}
        <div className="hero-scrub-testo contenitore absolute inset-0 flex flex-col justify-between pt-24 pb-[calc(var(--taglio)+1rem)] lg:justify-end lg:pb-[calc(var(--taglio)+2rem)]">
          {children}
        </div>
      </div>
    </section>
  );
}

const limita = (n: number) => Math.min(1, Math.max(0, n));
/** Parte e arriva piano (cubica). */
const entraEsce = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
/** Arriva piano (cubica). */
const esce = (t: number) => 1 - (1 - t) ** 3;
