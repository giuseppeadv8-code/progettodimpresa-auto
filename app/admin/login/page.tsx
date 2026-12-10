import type { Metadata } from "next";
import { FormAccesso } from "@/components/admin/FormAccesso";
import { Logo } from "@/components/sito/Logo";
import { supabaseConfigurato } from "@/lib/config";

export const metadata: Metadata = { title: "Accesso" };

export default function PaginaAccesso() {
  return (
    <main className="contenitore flex min-h-dvh max-w-md flex-col justify-center py-12">
      <Logo />
      <h1 className="mt-10 text-2xl font-bold tracking-[-0.02em]">Area riservata</h1>
      <p className="mt-2 text-muted">Da qui carichi le auto, cambi i prezzi e leggi i contatti.</p>
      <div className="mt-8">
        {supabaseConfigurato() ? (
          <FormAccesso />
        ) : (
          <p className="rounded-md border border-border bg-surface p-4 leading-relaxed text-muted">
            L&apos;accesso si attiva quando il sito è collegato a Supabase (vedi README).
          </p>
        )}
      </div>
    </main>
  );
}
