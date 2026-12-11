import {
  siBmw,
  siCitroen,
  siDacia,
  siDsautomobiles,
  siFiat,
  siFord,
  siHonda,
  siHyundai,
  siJeep,
  siKia,
  siMazda,
  siMini,
  siMitsubishi,
  siNissan,
  siOpel,
  siPeugeot,
  siRenault,
  siSeat,
  siSkoda,
  siSmart,
  siSuzuki,
  siTesla,
  siToyota,
  siVolkswagen,
  siVolvo,
  siAudi,
} from "simple-icons";

/**
 * Loghi delle case, monocromatici (Simple Icons, CC0), per la scelta per marca in home.
 * Uso descrittivo: dicono quali marche sono in vendita, senza far pensare a un concessionario ufficiale
 * (vedi la nota sui marchi nel footer). Decisione di Giuseppe dell'11/12/2026.
 * Le marche senza logo nella libreria (Alfa Romeo, Lancia, Land Rover, Mercedes-Benz) mostrano solo il nome.
 */
const LOGHI: Record<string, { path: string }> = {
  audi: siAudi,
  bmw: siBmw,
  citroen: siCitroen,
  dacia: siDacia,
  ds: siDsautomobiles,
  dsautomobiles: siDsautomobiles,
  fiat: siFiat,
  ford: siFord,
  honda: siHonda,
  hyundai: siHyundai,
  jeep: siJeep,
  kia: siKia,
  mazda: siMazda,
  mini: siMini,
  mitsubishi: siMitsubishi,
  nissan: siNissan,
  opel: siOpel,
  peugeot: siPeugeot,
  renault: siRenault,
  seat: siSeat,
  skoda: siSkoda,
  smart: siSmart,
  suzuki: siSuzuki,
  tesla: siTesla,
  toyota: siToyota,
  volkswagen: siVolkswagen,
  vw: siVolkswagen,
  volvo: siVolvo,
};

/** "Citroën", "ŠKODA", "Land Rover" → "citroen", "skoda", "landrover". */
export function chiaveMarca(marca: string): string {
  return marca
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** Tracciato SVG (viewBox 24×24) del logo della marca, o null se non c'è. */
export function logoMarca(marca: string): string | null {
  return LOGHI[chiaveMarca(marca)]?.path ?? null;
}
