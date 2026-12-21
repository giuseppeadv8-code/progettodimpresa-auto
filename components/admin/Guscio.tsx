import Link from "next/link";
import { LogOut } from "lucide-react";
import { esci } from "@/app/admin/azioni";
import { Logo } from "@/components/sito/Logo";
import type { Accesso } from "@/lib/admin/dati";

/** Intestazione dell'area admin, pensata per il telefono. */
export function IntestazioneAdmin({ attiva }: { attiva: "auto" | "lead" | "valutazioni" }) {
  const voce = (href: string, nome: string, chiave: "auto" | "lead" | "valutazioni") => (
    <Link
      href={href}
      aria-current={attiva === chiave ? "page" : undefined}
      className={`inline-flex min-h-11 items-center rounded-md px-3 text-[0.9375rem] font-medium ${
        attiva === chiave ? "bg-card text-text" : "text-muted hover:text-text"
      }`}
    >
      {nome}
    </Link>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg">
      <div className="contenitore flex h-14 items-center justify-between gap-3">
        <Logo compatto />
        <form action={esci}>
          <button type="submit" className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm text-muted hover:text-text">
            <LogOut aria-hidden="true" className="size-4" />
            Esci
          </button>
        </form>
      </div>
      <nav aria-label="Area riservata" className="contenitore flex gap-1 overflow-x-auto pb-2">
        {voce("/admin", "Auto", "auto")}
        {voce("/admin/lead", "Contatti", "lead")}
        {voce("/admin/valutazioni", "Valutazioni", "valutazioni")}
        <Link href="/" className="ml-auto inline-flex min-h-11 items-center px-2 text-sm text-muted hover:text-text">
          Vai al sito
        </Link>
      </nav>
    </header>
  );
}

/** Messaggi per chi non può usare l'area admin. */
export function AccessoNegato({ accesso }: { accesso: Exclude<Accesso, { stato: "admin" }> }) {
  return (
    <div className="contenitore max-w-xl py-16">
      <Logo />
      {accesso.stato === "non_configurato" ? (
        <>
          <h1 className="mt-10 text-2xl font-bold">L&apos;area riservata non è ancora attiva</h1>
          <p className="mt-3 leading-relaxed text-muted">
            Manca il collegamento a Supabase. Inserisci <code className="text-text">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code className="text-text">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> e{" "}
            <code className="text-text">SUPABASE_SECRET_KEY</code> in <code className="text-text">.env.local</code>{" "}
            (le istruzioni sono nel README). Intanto il sito mostra le auto di prova.
          </p>
        </>
      ) : accesso.stato === "non_abilitato" ? (
        <>
          <h1 className="mt-10 text-2xl font-bold">Questo account non è abilitato</h1>
          <p className="mt-3 leading-relaxed text-muted">
            {accesso.email ? `${accesso.email} ha` : "Hai"} fatto l&apos;accesso, ma non è tra gli amministratori del
            sito.
          </p>
          <form action={esci} className="mt-6">
            <button type="submit" className="pulsante pulsante-secondario">
              Esci
            </button>
          </form>
        </>
      ) : (
        <>
          <h1 className="mt-10 text-2xl font-bold">Accedi per continuare</h1>
          <Link href="/admin/login" className="pulsante pulsante-primario mt-6">
            Vai all&apos;accesso
          </Link>
        </>
      )}
    </div>
  );
}
