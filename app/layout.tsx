import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { siteUrl } from "@/lib/config";
import { AZIENDA } from "@/lib/azienda";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: AZIENDA.titolo,
    template: `%s | ${AZIENDA.titolo}`,
  },
  description:
    "Auto usate ad Alcamo (TP), rimesse a posto prima della vendita. Per ogni auto: interventi fatti con km e data e danni dichiarati.",
  applicationName: AZIENDA.titolo,
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: AZIENDA.titolo,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className={jakarta.variable}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
