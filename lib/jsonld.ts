import { AZIENDA } from "@/lib/azienda";
import { telefono, urlAssoluto } from "@/lib/config";
import { copertina, nomeAuto } from "@/lib/auto/logica";
import type { Auto } from "@/lib/auto/types";

/** AutoDealer: solo dati confermati (indirizzo e P.IVA finiscono qui quando arrivano). */
export function jsonLdAutoDealer() {
  const tel = telefono();
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": urlAssoluto("/#azienda"),
    name: AZIENDA.titolo,
    legalName: AZIENDA.ragioneSociale,
    url: urlAssoluto("/"),
    logo: urlAssoluto("/brand/logo-completo.png"),
    image: urlAssoluto("/brand/logo-completo.png"),
    ...(tel ? { telephone: tel.mostrato } : {}),
    ...(AZIENDA.partitaIva.confermato && AZIENDA.partitaIva.valore ? { vatID: AZIENDA.partitaIva.valore } : {}),
    address: {
      "@type": "PostalAddress",
      ...(AZIENDA.indirizzo.confermato && AZIENDA.indirizzo.via ? { streetAddress: AZIENDA.indirizzo.via } : {}),
      addressLocality: AZIENDA.citta,
      postalCode: AZIENDA.cap,
      addressRegion: AZIENDA.provincia,
      addressCountry: "IT",
    },
    areaServed: AZIENDA.regione,
    ...(AZIENDA.orari.confermato
      ? {
          openingHoursSpecification: AZIENDA.orari.fasce.map((f) => ({
            "@type": "OpeningHoursSpecification",
            dayOfWeek: f.giorni,
            opens: f.apre,
            closes: f.chiude,
          })),
        }
      : {}),
  };
}

const CARBURANTE: Record<string, string> = {
  benzina: "Gasoline",
  diesel: "Diesel",
  gpl: "LPG",
  metano: "CNG",
  ibrida: "Hybrid",
  ibrida_plugin: "PlugInHybrid",
  elettrica: "Electric",
};

/** Car + Offer per la scheda auto. */
export function jsonLdAuto(a: Auto) {
  const url = urlAssoluto(`/auto/${a.slug}`);
  const foto = a.foto.filter((f) => f.url).map((f) => f.url as string);
  const cover = copertina(a);
  return {
    "@context": "https://schema.org",
    "@type": "Car",
    "@id": `${url}#auto`,
    name: nomeAuto(a),
    url,
    brand: { "@type": "Brand", name: a.marca },
    model: a.modello,
    ...(a.versione ? { vehicleConfiguration: a.versione } : {}),
    ...(a.descrizione ? { description: a.descrizione } : {}),
    ...(foto.length ? { image: cover?.url ? [cover.url, ...foto.filter((u) => u !== cover.url)] : foto } : {}),
    ...(a.km != null ? { mileageFromOdometer: { "@type": "QuantitativeValue", value: a.km, unitCode: "KMT" } } : {}),
    ...(a.immatricolazione_anno
      ? {
          dateVehicleFirstRegistered: a.immatricolazione_mese
            ? `${a.immatricolazione_anno}-${String(a.immatricolazione_mese).padStart(2, "0")}`
            : String(a.immatricolazione_anno),
        }
      : {}),
    ...(a.alimentazione ? { fuelType: CARBURANTE[a.alimentazione] } : {}),
    ...(a.cambio ? { vehicleTransmission: a.cambio === "automatico" ? "AutomaticTransmission" : "ManualTransmission" } : {}),
    ...(a.posti ? { seatingCapacity: a.posti } : {}),
    ...(a.porte ? { numberOfDoors: a.porte } : {}),
    ...(a.colore ? { color: a.colore } : {}),
    ...(a.potenza_kw
      ? {
          vehicleEngine: {
            "@type": "EngineSpecification",
            enginePower: { "@type": "QuantitativeValue", value: a.potenza_kw, unitCode: "KWT" },
          },
        }
      : {}),
    itemCondition:
      a.condizioni === "nuovo" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "EUR",
      ...(a.prezzo != null ? { price: (a.prezzo / 100).toFixed(2) } : {}),
      availability:
        a.stato === "venduta"
          ? "https://schema.org/SoldOut"
          : a.stato === "prenotata"
            ? "https://schema.org/LimitedAvailability"
            : "https://schema.org/InStock",
      seller: { "@id": urlAssoluto("/#azienda") },
    },
  };
}

/** Serializza per <script type="application/ld+json"> evitando la chiusura del tag. */
export function serializzaJsonLd(dati: unknown): string {
  return JSON.stringify(dati).replace(/</g, "\\u003c");
}
