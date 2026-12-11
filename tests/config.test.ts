import { afterEach, describe, expect, it, vi } from "vitest";
import { cifreInternazionali, numeroWhatsapp } from "@/lib/config";

describe("numero unico per telefono e WhatsApp", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("ricava le cifre internazionali dal telefono", () => {
    expect(cifreInternazionali("+39 392 876 0440")).toBe("393928760440");
    expect(cifreInternazionali("0039 392 876 0440")).toBe("393928760440");
    expect(cifreInternazionali("392 876 0440")).toBe("393928760440");
    expect(cifreInternazionali(null)).toBeNull();
  });

  it("WhatsApp usa il telefono anche se l'altra variabile dice altro", () => {
    vi.stubEnv("NEXT_PUBLIC_TELEFONO", "+39 392 876 0440");
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMERO", "390000000000");
    expect(numeroWhatsapp()).toBe("393928760440");
  });

  it("senza telefono resta la variabile WhatsApp come riserva", () => {
    vi.stubEnv("NEXT_PUBLIC_TELEFONO", "");
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMERO", "393331234567");
    expect(numeroWhatsapp()).toBe("393331234567");
  });
});
