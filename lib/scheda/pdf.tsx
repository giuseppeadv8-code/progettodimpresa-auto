import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Document, Font, Image, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import sharp from "sharp";
import { AZIENDA } from "@/lib/azienda";
import { leggiFoto } from "@/lib/foto-server";
import { copertina, nomeAuto, registroInterventi } from "@/lib/auto/logica";
import { ETICHETTE, type Auto } from "@/lib/auto/types";
import { telefono, urlAssoluto } from "@/lib/config";
import {
  formatData,
  formatDataMese,
  formatImmatricolazione,
  formatKm,
  formatPotenza,
  formatPrezzo,
} from "@/lib/format";

const FONT = path.join(process.cwd(), "assets/fonts");
Font.register({
  family: "Jakarta",
  fonts: [
    { src: path.join(FONT, "PlusJakartaSans-400.woff"), fontWeight: 400 },
    { src: path.join(FONT, "PlusJakartaSans-500.woff"), fontWeight: 500 },
    { src: path.join(FONT, "PlusJakartaSans-700.woff"), fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((parola) => [parola]);

// Stampa: fondo bianco per risparmiare inchiostro; nero e giallo del brand solo nella fascia in alto.
const C = { nero: "#0A0A0A", testo: "#1C1C1C", grigio: "#5C5C5C", linea: "#D9D9D9", giallo: "#F1BE0A" };

const s = StyleSheet.create({
  pagina: { fontFamily: "Jakarta", fontSize: 9.5, color: C.testo, paddingBottom: 48 },
  fascia: { backgroundColor: C.nero, paddingVertical: 16, paddingHorizontal: 36, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  marchio: { flexDirection: "row", alignItems: "center" },
  simbolo: { width: 22, height: 24.4, marginRight: 9 },
  nomeMarchio: { color: "#F2F2F2", fontSize: 12, fontWeight: 700 },
  sottotitolo: { color: C.giallo, fontSize: 6.5, letterSpacing: 1.6, marginTop: 2 },
  fasciaDx: { color: "#A3A3A3", fontSize: 8, textAlign: "right" },
  corpo: { paddingHorizontal: 36, paddingTop: 22 },
  titolo: { fontSize: 20, fontWeight: 700, color: C.nero },
  sottotitoloAuto: { fontSize: 10, color: C.grigio, marginTop: 3 },
  rigaPrezzo: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.linea },
  prezzo: { fontSize: 22, fontWeight: 700, color: C.nero },
  stato: { fontSize: 9, fontWeight: 700, color: C.grigio },
  foto: { width: "100%", height: 300, objectFit: "cover", marginTop: 14 },
  sezione: { fontSize: 11, fontWeight: 700, color: C.nero, marginTop: 18, marginBottom: 6 },
  griglia: { flexDirection: "row", flexWrap: "wrap", borderTopWidth: 1, borderLeftWidth: 1, borderColor: C.linea },
  cella: { width: "25%", paddingVertical: 6, paddingHorizontal: 7, borderRightWidth: 1, borderBottomWidth: 1, borderColor: C.linea },
  etichetta: { fontSize: 6.5, letterSpacing: 1.2, color: C.grigio, textTransform: "uppercase" },
  valore: { fontSize: 9.5, fontWeight: 500, marginTop: 2 },
  riga: { flexDirection: "row", paddingVertical: 4.5, borderBottomWidth: 1, borderBottomColor: C.linea },
  voce: { flex: 1 },
  km: { width: 80, textAlign: "right", fontWeight: 500 },
  data: { width: 52, textAlign: "right", color: C.grigio },
  testo: { lineHeight: 1.05 },
  piede: { position: "absolute", bottom: 20, left: 36, right: 36, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: C.grigio },
});

async function fotoJpeg(url: string | null | undefined): Promise<Buffer | null> {
  const input = await leggiFoto(url);
  if (!input) return null;
  try {
    return await sharp(input).resize({ width: 1400, withoutEnlargement: true }).jpeg({ quality: 80 }).toBuffer();
  } catch {
    return null;
  }
}

function SchedaPdf({ a, foto, simbolo }: { a: Auto; foto: Buffer | null; simbolo: Buffer }) {
  const tel = telefono();
  const dati: [string, string][] = [
    ["Chilometri", formatKm(a.km)],
    ["Immatricolazione", formatImmatricolazione(a.immatricolazione_mese, a.immatricolazione_anno)],
    ["Alimentazione", a.alimentazione ? ETICHETTE.alimentazione[a.alimentazione] : "—"],
    ["Cambio", a.cambio ? ETICHETTE.cambio[a.cambio] : "—"],
    ["Potenza", formatPotenza(a.potenza_kw, a.potenza_cv)],
    ["Carrozzeria", a.carrozzeria ? ETICHETTE.carrozzeria[a.carrozzeria] : "—"],
    ["Trazione", a.trazione ? ETICHETTE.trazione[a.trazione] : "—"],
    ["Classe", a.classe ? ETICHETTE.classe[a.classe] : "—"],
    ["Posti", a.posti != null ? String(a.posti) : "—"],
    ["Condizioni", a.condizioni ? ETICHETTE.condizioni[a.condizioni] : "—"],
    ["Colore", a.colore ?? "—"],
    ["Neopatentati", a.neopatentati == null ? "—" : a.neopatentati ? "Sì" : "No"],
  ];
  const registro = registroInterventi(a);

  return (
    <Document title={`Scheda tecnica ${nomeAuto(a)}`} author={AZIENDA.ragioneSociale} language="it">
      <Page size="A4" style={s.pagina}>
        <View style={s.fascia} fixed>
          <View style={s.marchio}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- Image di react-pdf, non un <img> */}
            <Image src={simbolo} style={s.simbolo} />
            <View>
              <Text style={s.nomeMarchio}>{AZIENDA.marchio}</Text>
              <Text style={s.sottotitolo}>{AZIENDA.sottotitolo.toUpperCase()}</Text>
            </View>
          </View>
          <Text style={s.fasciaDx}>
            {AZIENDA.citta} ({AZIENDA.provincia}){tel ? `\n${tel.mostrato}` : ""}
          </Text>
        </View>

        <View style={s.corpo}>
          <Text style={s.titolo}>{nomeAuto(a)}</Text>
          <Text style={s.sottotitoloAuto}>Scheda tecnica aggiornata al {formatData(new Date().toISOString())}</Text>

          <View style={s.rigaPrezzo}>
            <Text style={s.prezzo}>{a.stato === "venduta" ? "Venduta" : formatPrezzo(a.prezzo)}</Text>
            <Text style={s.stato}>{a.stato === "prenotata" ? "Prenotata" : ""}</Text>
          </View>

          {/* eslint-disable-next-line jsx-a11y/alt-text -- Image di react-pdf, non un <img> */}
          {foto && <Image src={foto} style={s.foto} />}

          <Text style={s.sezione}>Dati principali</Text>
          <View style={s.griglia}>
            {dati.map(([k, v]) => (
              <View key={k} style={s.cella}>
                <Text style={s.etichetta}>{k}</Text>
                <Text style={s.valore}>{v}</Text>
              </View>
            ))}
          </View>

          <Text style={s.sezione} break={Boolean(foto)}>
            Manutenzioni
          </Text>
          {registro.length === 0 ? (
            <Text>Nessun intervento registrato.</Text>
          ) : (
            registro.map((v) => (
              <View key={v.id} style={s.riga} wrap={false}>
                <Text style={s.voce}>
                  {v.tipo === "previsto" ? "Previsto: " : ""}
                  {v.voce}
                </Text>
                <Text style={s.km}>{v.km != null ? formatKm(v.km) : "—"}</Text>
                <Text style={s.data}>{v.data ? formatDataMese(v.data) : ""}</Text>
              </View>
            ))
          )}
          {a.manutenzioni.gomme.stato && (
            <Text style={{ marginTop: 6 }}>Stato delle gomme: {ETICHETTE.gomme[a.manutenzioni.gomme.stato]}</Text>
          )}

          <Text style={s.sezione}>Danni</Text>
          {a.danni.length === 0 ? (
            <Text>Nessun danno dichiarato.</Text>
          ) : (
            a.danni.map((d, i) => (
              <View key={i} style={s.riga} wrap={false}>
                <Text style={s.voce}>
                  {d.zona ? `${d.zona}: ` : ""}
                  {d.descrizione}
                </Text>
                <Text style={{ width: 80, textAlign: "right" }}>{d.riparato ? "Riparato" : "Non riparato"}</Text>
              </View>
            ))
          )}

          {a.carfax_disponibile && a.carfax_url && (
            <>
              <Text style={s.sezione}>Report Carfax</Text>
              <Text>Disponibile: {a.carfax_url}</Text>
            </>
          )}

          {a.descrizione && (
            <>
              <Text style={s.sezione}>Descrizione</Text>
              <Text style={s.testo}>{a.descrizione}</Text>
            </>
          )}
        </View>

        <View style={s.piede} fixed>
          <Text>{urlAssoluto(`/auto/${a.slug}`)}</Text>
          <Text render={({ pageNumber, totalPages }) => `${AZIENDA.ragioneSociale} · ${pageNumber}/${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export async function creaPdfScheda(a: Auto): Promise<Buffer> {
  const foto = await fotoJpeg(copertina(a)?.url);
  const simbolo = await readFile(path.join(process.cwd(), "public/brand/simbolo-p.png"));
  return renderToBuffer(<SchedaPdf a={a} foto={foto} simbolo={simbolo} />);
}
