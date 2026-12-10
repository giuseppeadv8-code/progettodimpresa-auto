import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft } from "lucide-react";
import { FormAuto } from "@/components/admin/FormAuto";
import { AccessoNegato, IntestazioneAdmin } from "@/components/admin/Guscio";
import { accessoCorrente, autoAdmin } from "@/lib/admin/dati";
import { nomeBreve } from "@/lib/auto/logica";
import { garanziaConfermata } from "@/lib/config";

export const metadata: Metadata = { title: "Scheda auto" };

export default function PaginaModificaAuto(props: PageProps<"/admin/auto/[id]">) {
  return (
    <Suspense fallback={<p className="contenitore py-10 text-muted">Carico la scheda…</p>}>
      <Modifica params={props.params} />
    </Suspense>
  );
}

async function Modifica({ params }: { params: PageProps<"/admin/auto/[id]">["params"] }) {
  const { id } = await params;
  const accesso = await accessoCorrente();
  if (accesso.stato !== "admin") return <AccessoNegato accesso={accesso} />;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const auto = await autoAdmin(id);
  if (!auto) notFound();

  return (
    <>
      <IntestazioneAdmin attiva="auto" />
      <main className="contenitore max-w-3xl py-5">
        <Link href="/admin" className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-text">
          <ChevronLeft aria-hidden="true" className="size-4" />
          Tutte le auto
        </Link>
        <h1 className="mb-4 text-2xl font-bold tracking-[-0.02em]">
          {auto.marca || auto.modello ? nomeBreve(auto) : "Nuova auto"}
        </h1>
        <FormAuto key={auto.id} auto={auto} garanziaConfermata={garanziaConfermata()} />
      </main>
    </>
  );
}
