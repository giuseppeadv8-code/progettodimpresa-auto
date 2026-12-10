import Link from "next/link";
import { Footer } from "@/components/sito/Footer";
import { Header } from "@/components/sito/Header";

export default function NonTrovata() {
  return (
    <>
      <Header />
      <main id="contenuto" className="contenitore py-20 sm:py-28">
        <h1 className="max-w-[20ch] text-[clamp(2rem,5vw,3rem)] leading-[1.05] font-bold tracking-[-0.03em]">
          Questa pagina non c&apos;è, o l&apos;auto non è più online
        </h1>
        <p className="mt-4 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted">
          Se cercavi un&apos;auto precisa, guarda quelle in vendita adesso oppure scrivi ad Alessio.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/auto" className="pulsante pulsante-primario">
            Vedi le auto in vendita
          </Link>
          <Link href="/contatti" className="pulsante pulsante-secondario">
            Contatti
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
