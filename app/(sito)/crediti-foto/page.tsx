import type { Metadata } from "next";
import Image from "next/image";
import { PaginaTesto } from "@/components/sito/PaginaTesto";
import crediti from "@/public/demo/crediti.json";

export const metadata: Metadata = {
  title: "Crediti delle foto di esempio",
  robots: { index: false },
};

type Voce = { file: string; chiave: string; autore: string; licenza: string; licenzaUrl: string | null; fonte: string };

/**
 * Le auto di prova usano foto reali dei modelli prese da Wikimedia Commons, con licenze libere.
 * Qui l'attribuzione completa. Sparisce con le auto vere (link nel footer solo in modalità prova).
 */
export default function CreditiFoto() {
  const voci = Object.values(crediti as Record<string, Voce[]>).flat();
  return (
    <PaginaTesto titolo="Crediti delle foto di esempio" aggiornata="29/11/2026">
      <p>
        Le auto mostrate ora sono di prova e non sono in vendita. Per far vedere il sito con immagini vere abbiamo usato
        foto dei modelli pubblicate su Wikimedia Commons con licenza libera. Le foto sono state ridimensionate e
        portate al formato 4:3; dove la foto era più larga, il fondo sopra e sotto è la stessa foto sfocata.
      </p>
      <ul className="!mt-8 grid list-none gap-4 sm:grid-cols-2 [&_li]:!ml-0 [&_li]:!list-none">
        {voci.map((v) => (
          <li key={v.file} className="flex gap-4 rounded-md border border-border bg-surface p-3">
            <Image src={v.file} alt="" width={120} height={90} className="h-[90px] w-[120px] shrink-0 rounded-sm object-cover" />
            <div className="min-w-0 text-sm leading-snug">
              <p className="font-bold">
                <a href={v.fonte} target="_blank" rel="noopener" className="underline hover:text-accent-testo">
                  {decodeURIComponent(v.fonte.split("File:")[1] ?? v.file).replaceAll("_", " ")}
                </a>
              </p>
              <p className="mt-1 text-muted">Autore: {v.autore}</p>
              <p className="text-muted">
                Licenza:{" "}
                {v.licenzaUrl ? (
                  <a href={v.licenzaUrl} target="_blank" rel="noopener license" className="underline hover:text-text">
                    {v.licenza}
                  </a>
                ) : (
                  v.licenza
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </PaginaTesto>
  );
}
