import { Suspense } from "react";
import { BannerProva } from "@/components/sito/BannerProva";
import { Footer } from "@/components/sito/Footer";
import { Header } from "@/components/sito/Header";
import { TracciaVisita } from "@/components/sito/TracciaVisita";
import { WidgetWhatsapp } from "@/components/sito/WidgetWhatsapp";
import { numeroWhatsapp, siteUrl } from "@/lib/config";

export default function LayoutSito({ children }: LayoutProps<"/">) {
  const wa = numeroWhatsapp();
  return (
    <>
      <a
        href="#contenuto"
        className="sr-only z-50 rounded-sm bg-accent px-3 py-2 font-bold text-nero focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Vai al contenuto
      </a>
      <Header />
      <BannerProva />
      <main id="contenuto">{children}</main>
      <Footer />
      {/* usePathname nel widget: senza Suspense la pagina non resterebbe statica con cacheComponents */}
      {wa ? (
        <Suspense fallback={null}>
          <WidgetWhatsapp numero={wa} base={siteUrl()} />
        </Suspense>
      ) : null}
      <Suspense fallback={null}>
        <TracciaVisita />
      </Suspense>
    </>
  );
}
