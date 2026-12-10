import { ImageResponse } from "next/og";
import { AZIENDA } from "@/lib/azienda";
import { copertina, nomeBreve, prezzoRibassato } from "@/lib/auto/logica";
import { autoPerSlug, autoPubbliche, inModalitaProva } from "@/lib/auto/repository";
import { datiSilhouette } from "@/components/auto/Silhouette";
import { ETICHETTE } from "@/lib/auto/types";
import { formatKm, formatPrezzo } from "@/lib/format";
import { fontOg, fotoPerOg, simboloOg } from "@/lib/og";

export const alt = "Anteprima dell'auto con foto, nome e prezzo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  const tutte = await autoPubbliche();
  return tutte.map((a) => ({ slug: a.slug }));
}

/** Anteprima del link su WhatsApp: copertina a sinistra, nome e prezzo a destra. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await autoPerSlug(slug);
  const [fonts, simbolo] = await Promise.all([fontOg(), simboloOg()]);
  const foto = a ? await fotoPerOg(copertina(a)?.url, 760, 630) : null;

  const venduta = a?.stato === "venduta";
  const profilo = datiSilhouette(a?.carrozzeria ?? null);
  const [x1, x2, cy, r] = profilo.ruote;
  const prova = inModalitaProva();
  const dettagli = a
    ? [
        a.immatricolazione_anno ? String(a.immatricolazione_anno) : null,
        a.km != null ? formatKm(a.km) : null,
        a.alimentazione ? ETICHETTE.alimentazione[a.alimentazione] : null,
      ].filter(Boolean)
    : [];

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0A0A0A", fontFamily: "Plus Jakarta Sans" }}>
        <div
          style={{
            display: "flex",
            width: 760,
            height: 630,
            background: "#1C1C1C",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {foto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={foto} width={760} height={630} alt="" style={{ objectFit: "cover" }} />
          ) : (
            // Nessuna foto ancora: il profilo a tratto dell'auto sulla linea d'orizzonte, non un riquadro vuoto.
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", width: 760, height: 630 }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 410, height: 2, background: "#2A2A2A" }} />
              <svg
                width={560}
                height={222}
                viewBox="0 0 202 80"
                fill="none"
                stroke="#5A5A5A"
                strokeWidth={1.4}
                style={{ position: "absolute", top: 189, left: 100 }}
              >
                <path d={profilo.corpo} />
                {profilo.vetri.map((d) => (
                  <path key={d} d={d} />
                ))}
                <circle cx={x1} cy={cy} r={r} />
                <circle cx={x2} cy={cy} r={r} />
              </svg>
              <div style={{ position: "absolute", bottom: 40, left: 44, display: "flex", color: "#A3A3A3", fontSize: 20, letterSpacing: 3 }}>
                FOTO IN ARRIVO
              </div>
            </div>
          )}
          {prova && (
            <div style={{ position: "absolute", top: 32, left: 32, display: "flex", background: "#0A0A0A", color: "#F1BE0A", border: "2px solid #F1BE0A", fontSize: 22, fontWeight: 700, padding: "6px 14px" }}>
              AUTO DI PROVA, NON IN VENDITA
            </div>
          )}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 440,
            padding: "48px 44px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={simbolo} width={40} height={44} alt="" />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", color: "#F2F2F2", fontSize: 24, fontWeight: 700 }}>{AZIENDA.marchio}</div>
              <div style={{ display: "flex", color: "#F1BE0A", fontSize: 13, letterSpacing: 3, fontWeight: 500 }}>
                {AZIENDA.sottotitolo.toUpperCase()}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", color: "#F2F2F2", fontSize: 50, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1.5 }}>
              {a ? nomeBreve(a) : "Auto usate ad Alcamo"}
            </div>
            {a?.versione && <div style={{ display: "flex", color: "#A3A3A3", fontSize: 24, marginTop: 10 }}>{a.versione}</div>}
            <div style={{ display: "flex", color: "#A3A3A3", fontSize: 24, marginTop: 18 }}>{dettagli.join(", ")}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            {a && prezzoRibassato(a) && !venduta && (
              // Taglio diagonale della P: un triangolo SVG accanto al rettangolo (Satori non regge clip-path).
              <div style={{ display: "flex", alignSelf: "flex-start", marginBottom: 12 }}>
                <div style={{ display: "flex", color: "#0A0A0A", background: "#F1BE0A", fontSize: 18, fontWeight: 700, height: 32, alignItems: "center", padding: "0 6px 0 12px" }}>
                  Prezzo ribassato
                </div>
                <svg width={13} height={32} viewBox="0 0 13 32">
                  <polygon points="0,0 13,0 0,32" fill="#F1BE0A" />
                </svg>
              </div>
            )}
            <div style={{ display: "flex", color: venduta ? "#A3A3A3" : "#F1BE0A", fontSize: 64, fontWeight: 700, letterSpacing: -1 }}>
              {a ? (venduta ? "Venduta" : formatPrezzo(a.prezzo)) : ""}
            </div>
            <div style={{ display: "flex", color: "#A3A3A3", fontSize: 20, marginTop: 6 }}>
              {`${AZIENDA.citta} (${AZIENDA.provincia})`}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
