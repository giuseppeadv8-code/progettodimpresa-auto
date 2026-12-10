import { describe, expect, it } from "vitest";
import {
  cvToKw,
  euroToCentesimi,
  formatDataMese,
  formatImmatricolazione,
  formatKm,
  formatPotenza,
  formatPrezzo,
  kwToCv,
  testoToIntero,
} from "@/lib/format";

describe("formattazione", () => {
  it("prezzo in centesimi → euro con punto delle migliaia", () => {
    expect(formatPrezzo(1290000)).toBe("12.900 €");
    expect(formatPrezzo(590000)).toBe("5.900 €");
    expect(formatPrezzo(null)).toBe("Prezzo su richiesta");
  });

  it("km interi con separatore", () => {
    expect(formatKm(148000)).toBe("148.000 km");
    expect(formatKm(0)).toBe("0 km");
  });

  it("potenza kW e CV si calcolano a vicenda", () => {
    expect(kwToCv(77)).toBe(105);
    expect(cvToKw(116)).toBe(85);
    expect(formatPotenza(85, null)).toBe("85 kW (116 CV)");
    expect(formatPotenza(null, 116)).toBe("85 kW (116 CV)");
    expect(formatPotenza(null, null)).toBe("—");
  });

  it("date", () => {
    expect(formatImmatricolazione(3, 2016)).toBe("03/2016");
    expect(formatImmatricolazione(null, 2016)).toBe("2016");
    expect(formatDataMese("2024-03-20")).toBe("03/2024");
  });

  it("input scritti da una persona", () => {
    expect(euroToCentesimi("12.900")).toBe(1290000);
    expect(euroToCentesimi("12900,50 €")).toBe(1290050);
    expect(euroToCentesimi("")).toBeNull();
    expect(euroToCentesimi("abc")).toBeNull();
    expect(testoToIntero("148.000")).toBe(148000);
    expect(testoToIntero("148000 km")).toBe(148000);
    expect(testoToIntero("-3")).toBeNull();
  });
});
