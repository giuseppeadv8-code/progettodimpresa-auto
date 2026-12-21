"use client";

/**
 * Navbar fluttuante in vetro con pillola che scorre sul link indicato.
 * Componente esterno adattato al sito:
 * - token del brand al posto di quelli shadcn (bg/text/muted/card/accent/nero);
 * - next/link per navigare senza ricaricare;
 * - il pulsante principale può essere un link (ctaHref) oltre che un'azione;
 * - brandIcon senza cerchio colorato (il simbolo P è già un logo);
 * - testi accessibili in italiano;
 * - materiale del sito (revisione 30/11): angoli 6-8 px, fondo pieno, niente vetro, ombre, filo di luce
 *   né ingresso animato. Resta la pillola che scorre sul link indicato.
 */

import Link from "next/link";
import { LinkAvvio } from "./link-avvio";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/* ==========================================================================
   Types
   ========================================================================== */

export interface NavItem {
  label: string;
  href: string;
}

export interface ComponentProps {
  brandName: string;
  /** Mostrato prima del nome. Senza, si usa la prima lettera del nome. */
  brandIcon?: ReactNode;
  /** Riga piccola sotto il nome (es. "Automotive & servizi"). */
  brandTagline?: string;
  navItems: NavItem[];
  ctaLabel: string;
  /** Se c'è, su telefono il pulsante resta nella barra con questo testo corto (oltre che nel menu). */
  ctaLabelBreve?: string;
  /** Effetto "avvio motore" sul pulsante (solo link interno, variante primaria): components/ui/link-avvio.tsx. */
  ctaAvvio?: boolean;
  /** "primario" giallo pieno; "secondario" con il bordo (per WhatsApp: il giallo resta all'azione della pagina). */
  ctaVariant?: "primario" | "secondario";
  /** Icona davanti al testo del pulsante. */
  ctaIcon?: ReactNode;
  /** Se c'è, il pulsante è un link. Gli URL esterni si aprono in una nuova scheda. */
  ctaHref?: string;
  onCtaClick?: () => void;
  /** Dove porta il marchio. Default "/". */
  brandHref?: string;
  /** Link della pagina corrente. Se manca, la navbar lo tiene da sola. */
  activeHref?: string;
  defaultActiveHref?: string;
  onNavigate?: (href: string) => void;
  /** Per link "#sezione": evidenzia quella in vista durante lo scorrimento. */
  trackSections?: boolean;
  position?: "fixed" | "sticky" | "absolute" | "static";
  className?: string;
}

interface NavLinksProps {
  items: NavItem[];
  active: string;
  hovered: string | null;
  layoutId: string;
  vertical?: boolean;
  reduceMotion: boolean;
  onHover: (href: string | null) => void;
  onSelect: (href: string) => void;
}

/* ==========================================================================
   Constants and helpers
   ========================================================================== */

// Scritte per intero così Tailwind vede ogni classe
const POSITION: Record<NonNullable<ComponentProps["position"]>, string> = {
  fixed: "fixed inset-x-0 top-3 sm:top-4",
  sticky: "sticky top-3 sm:top-4",
  absolute: "absolute inset-x-0 top-3 sm:top-4",
  static: "relative mt-3",
};

const SPRING = { type: "spring", stiffness: 420, damping: 34, mass: 0.8 } as const;

function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const esterno = (href: string) => /^https?:\/\//.test(href);

/* ==========================================================================
   NavLinks: la pillola scorre sul link indicato, o su quello corrente
   ========================================================================== */

function NavLinks({ items, active, hovered, layoutId, vertical = false, reduceMotion, onHover, onSelect }: NavLinksProps) {
  const highlighted = hovered ?? active;

  return (
    <ul role="list" className={cn("flex", vertical ? "flex-col gap-1" : "items-center gap-1")}>
      {items.map((item) => {
        const isActive = item.href === active;
        const isHighlighted = item.href === highlighted;

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              onClick={() => onSelect(item.href)}
              onPointerEnter={(e) => e.pointerType === "mouse" && onHover(item.href)}
              onPointerLeave={() => onHover(null)}
              onFocus={() => onHover(item.href)}
              onBlur={() => onHover(null)}
              className={cn(
                "relative isolate flex items-center rounded-md px-4 py-2 text-sm font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-accent-testo",
                vertical && "py-3 text-base",
                isHighlighted ? "text-text" : "text-muted",
              )}
            >
              {isHighlighted && (
                <motion.span
                  layoutId={layoutId}
                  aria-hidden="true"
                  transition={reduceMotion ? { duration: 0 } : SPRING}
                  className="absolute inset-0 -z-10 rounded-md bg-card"
                />
              )}
              {item.label}
              {isActive && <span aria-hidden="true" className="ml-2 h-1.5 w-1.5 rounded-full bg-accent" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/* ==========================================================================
   Component
   ========================================================================== */

export function Component({
  brandName,
  brandIcon,
  brandTagline,
  navItems,
  ctaLabel,
  ctaLabelBreve,
  ctaAvvio = false,
  ctaIcon,
  ctaVariant = "primario",
  ctaHref,
  onCtaClick,
  brandHref = "/",
  activeHref,
  defaultActiveHref,
  onNavigate,
  trackSections = false,
  position = "fixed",
  className,
}: ComponentProps) {
  const [internalActive, setInternalActive] = useState(defaultActiveHref ?? navItems[0]?.href ?? "");
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const desktopId = useId();
  const mobileId = useId();
  const panelId = useId();

  const reduceMotion = useReducedMotion() ?? false;
  const active = activeHref ?? internalActive;

  const handleSelect = useCallback(
    (href: string) => {
      setInternalActive(href);
      setOpen(false);
      onNavigate?.(href);
    },
    [onNavigate],
  );

  // Un po' più di ombra quando la pagina è scesa
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Segue la pagina: evidenzia il link della sezione in vista
  useEffect(() => {
    if (!trackSections) return;
    const sections = navItems
      .map((item) => item.href)
      .filter((href) => href.startsWith("#") && href.length > 1)
      .map((href) => document.getElementById(href.slice(1)))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const inView = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (inView) setInternalActive(`#${inView.target.id}`);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [trackSections, navItems]);

  // Menu su telefono: si chiude con Esc, toccando fuori e quando lo schermo si allarga
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 768px)");
    const onResize = (e: MediaQueryListEvent) => e.matches && setOpen(false);

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    wide.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      wide.removeEventListener("change", onResize);
    };
  }, [open]);

  const ctaClasses =
    // Niente "display" qui: lo decide chi usa il pulsante (senza tailwind-merge "hidden" non vincerebbe)
    "h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-bold outline-none transition-[background-color,border-color] duration-200 focus-visible:ring-2 focus-visible:ring-accent-testo focus-visible:ring-offset-2 focus-visible:ring-offset-bg " +
    (ctaVariant === "primario"
      ? "bg-accent text-nero hover:bg-accent-hover"
      : "border border-border-strong text-text hover:border-muted hover:bg-card");

  const cta = (extra: string, dopo?: () => void, etichetta = ctaLabel) => {
    const contenuto = (
      <>
        {ctaIcon}
        {etichetta}
      </>
    );
    if (ctaHref && esterno(ctaHref)) {
      return (
        <a href={ctaHref} target="_blank" rel="noopener" onClick={dopo} className={cn(ctaClasses, extra)}>
          {contenuto}
        </a>
      );
    }
    if (ctaHref && ctaAvvio && ctaVariant === "primario") {
      return (
        <LinkAvvio href={ctaHref} onClick={dopo} className={cn(ctaClasses, extra)}>
          {contenuto}
        </LinkAvvio>
      );
    }
    if (ctaHref) {
      return (
        <Link href={ctaHref} onClick={dopo} className={cn(ctaClasses, extra)}>
          {contenuto}
        </Link>
      );
    }
    return (
      <button
        type="button"
        onClick={() => {
          dopo?.();
          onCtaClick?.();
        }}
        className={cn(ctaClasses, extra)}
      >
        {contenuto}
      </button>
    );
  };

  return (
    <header className={cn("pointer-events-none z-50 flex justify-center px-3", POSITION[position], className)}>
      <motion.div
        ref={rootRef}
        className="pointer-events-auto relative w-full max-w-md md:w-auto md:max-w-none"
      >
        <nav
          aria-label="Principale"
          className={cn(
            "relative flex items-center justify-between gap-2 rounded-lg border px-2 py-2 transition-colors duration-300 md:gap-4",
            scrolled ? "border-border-strong bg-surface" : "border-border bg-bg",
          )}
        >
          {/* Marchio */}
          <Link
            href={brandHref}
            onClick={() => handleSelect(brandHref)}
            className="flex items-center gap-2.5 rounded-md py-1 pr-3 pl-2 text-text outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-accent-testo"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center">
              {brandIcon ?? (
                <span aria-hidden="true" className="font-bold">
                  {brandName.charAt(0).toUpperCase()}
                </span>
              )}
            </span>
            <span className="flex flex-col leading-none">
              <span translate="no" className="text-[0.9375rem] font-bold tracking-[-0.01em]">
                {brandName}
              </span>
              {brandTagline && (
                <span className="mt-1 text-[0.6875rem] font-medium tracking-[0.2em] text-accent-testo">
                  {brandTagline}
                </span>
              )}
            </span>
          </Link>

          {/* Link, da tablet in su */}
          <div className="hidden md:block">
            <NavLinks
              items={navItems}
              active={active}
              hovered={hovered}
              layoutId={`nav-pill-${desktopId}`}
              reduceMotion={reduceMotion}
              onHover={setHovered}
              onSelect={handleSelect}
            />
          </div>

          {/* Pulsante, da tablet in su */}
          {cta("hidden md:inline-flex")}

          {/* Pulsante corto, su telefono: resta visibile senza aprire il menu */}
          {ctaLabelBreve &&
            cta(
              cn("ml-auto inline-flex h-9 whitespace-nowrap px-3 text-[0.8125rem] md:hidden", open && "invisible"),
              undefined,
              ctaLabelBreve,
            )}

          {/* Menu, su telefono */}
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? "Chiudi il menu" : "Apri il menu"}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-text outline-none transition-colors hover:bg-card focus-visible:ring-2 focus-visible:ring-accent-testo md:hidden"
          >
            <span aria-hidden="true" className="relative block h-3.5 w-5">
              <span
                className={cn(
                  "absolute top-0 left-0 block h-0.5 w-5 rounded-full bg-current transition-transform duration-200 ease-out motion-reduce:transition-none",
                  open && "translate-y-1.5 rotate-45",
                )}
              />
              <span
                className={cn(
                  "absolute top-1.5 left-0 block h-0.5 w-5 rounded-full bg-current transition-[scale,opacity] duration-200 ease-out motion-reduce:transition-none",
                  open ? "scale-x-0 opacity-0" : "opacity-100",
                )}
              />
              <span
                className={cn(
                  "absolute top-3 left-0 block h-0.5 w-5 rounded-full bg-current transition-transform duration-200 ease-out motion-reduce:transition-none",
                  open && "-translate-y-1.5 -rotate-45",
                )}
              />
            </span>
          </button>
        </nav>

        {/* Pannello del menu su telefono */}
        <AnimatePresence>
          {open && (
            <motion.div
              id={panelId}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
              transition={reduceMotion ? { duration: 0.1 } : SPRING}
              style={{ transformOrigin: "top center" }}
              className="absolute inset-x-0 top-full mt-2 rounded-lg border border-border-strong bg-surface p-2 md:hidden"
            >
              <NavLinks
                items={navItems}
                active={active}
                hovered={hovered}
                layoutId={`nav-pill-${mobileId}`}
                vertical
                reduceMotion={reduceMotion}
                onHover={setHovered}
                onSelect={handleSelect}
              />
              <div className="mt-2 border-t border-border p-1 pt-3">
                {cta("inline-flex h-12 w-full", () => setOpen(false))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </header>
  );
}

export default Component;
