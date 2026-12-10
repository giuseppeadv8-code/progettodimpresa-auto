import { describe, expect, it, vi } from "vitest";
import { aggiornaProvenienza, estraiTracciamento } from "@/lib/lead/provenienza";
import { formDataInLead, leadSchema } from "@/lib/lead/schema";
import {
  attesaProssimoTentativo,
  corpoWebhook,
  inviaWebhook,
  type LeadSalvato,
} from "@/lib/lead/webhook";
import { creaToken, verificaToken } from "@/lib/scheda/token";
import { linkWhatsapp, messaggioWhatsappAuto } from "@/lib/whatsapp";

describe("provenienza", () => {
  it("estrae solo i campi tracciati", () => {
    expect(estraiTracciamento("?utm_source=facebook&utm_medium=cpc&x=1&fbclid=abc")).toEqual({
      utm_source: "facebook",
      utm_medium: "cpc",
      fbclid: "abc",
    });
  });
  it("tiene la provenienza per tutta la visita", () => {
    const prima = aggiornaProvenienza(
      null,
      { pathname: "/auto/x", search: "?utm_source=wa" },
      "https://l.facebook.com/",
      "sito.it",
    );
    expect(prima).toMatchObject({
      utm_source: "wa",
      pagina_ingresso: "/auto/x?utm_source=wa",
      referrer: "https://l.facebook.com/",
    });
    const dopo = aggiornaProvenienza(prima, { pathname: "/contatti", search: "" }, "https://sito.it/auto/x", "sito.it");
    expect(dopo).toBe(prima);
  });
  it("un nuovo link tracciato sostituisce il precedente", () => {
    const prima = aggiornaProvenienza(null, { pathname: "/", search: "?utm_source=wa" }, "", "sito.it");
    const dopo = aggiornaProvenienza(prima, { pathname: "/auto", search: "?gclid=g1" }, "", "sito.it");
    expect(dopo).toMatchObject({ gclid: "g1", pagina_ingresso: "/auto?gclid=g1" });
    expect(dopo.utm_source).toBeUndefined();
  });
  it("ignora il referrer interno", () => {
    const p = aggiornaProvenienza(null, { pathname: "/", search: "" }, "https://sito.it/auto", "sito.it");
    expect(p.referrer).toBeUndefined();
  });
});

describe("validazione lead", () => {
  const fd = (campi: Record<string, string>) => {
    const f = new FormData();
    Object.entries(campi).forEach(([k, v]) => f.set(k, v));
    return formDataInLead(f);
  };
  it("accetta un contatto minimo e normalizza il telefono", () => {
    const r = leadSchema.safeParse(
      fd({ tipo: "informazioni", nome: "Mario", telefono: "333 123 4567", consenso_privacy: "on" }),
    );
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.telefono).toBe("3331234567");
      expect(r.data.email).toBeNull();
    }
  });
  it("rifiuta senza consenso, con telefono o email sbagliati", () => {
    expect(leadSchema.safeParse(fd({ tipo: "informazioni", nome: "Mario", telefono: "3331234567" })).success).toBe(false);
    expect(
      leadSchema.safeParse(fd({ tipo: "informazioni", nome: "Mario", telefono: "12", consenso_privacy: "on" })).success,
    ).toBe(false);
    expect(
      leadSchema.safeParse(
        fd({ tipo: "informazioni", nome: "Mario", telefono: "3331234567", email: "no", consenso_privacy: "on" }),
      ).success,
    ).toBe(false);
  });
});

describe("webhook app TAC", () => {
  const lead: LeadSalvato = {
    id: 7,
    creato_il: "2026-11-28T10:00:00Z",
    tipo: "informazioni",
    nome: "Mario",
    telefono: "3331234567",
    email: null,
    messaggio: null,
    auto_id: "u1",
    auto_nome: "Audi A1",
    pagina: "/auto/a1",
    pagina_ingresso: "/auto/a1?utm_source=wa",
    referrer: null,
    utm_source: "wa",
    utm_medium: null,
    utm_campaign: null,
    utm_term: null,
    utm_content: null,
    fbclid: null,
    gclid: null,
    tentativi: 0,
  };
  it("il corpo porta contatto, auto e provenienza", () => {
    const c = corpoWebhook(lead, "https://x/auto/a1");
    expect(c.contatto.telefono).toBe("3331234567");
    expect(c.auto?.url).toBe("https://x/auto/a1");
    expect(c.provenienza.utm_source).toBe("wa");
  });
  it("un errore HTTP non lancia: torna ok=false", async () => {
    const f = vi.fn().mockResolvedValue(new Response("no", { status: 500 }));
    expect(await inviaWebhook({ url: "https://x", segreto: "s" }, {}, f as unknown as typeof fetch)).toEqual({
      ok: false,
      errore: "HTTP 500",
    });
    expect(f.mock.calls[0][1].headers.authorization).toBe("Bearer s");
  });
  it("attese crescenti tra i tentativi", () => {
    expect(attesaProssimoTentativo(1)).toBe(60_000);
    expect(attesaProssimoTentativo(4)).toBe(3_600_000);
    expect(attesaProssimoTentativo(9)).toBe(21_600_000);
  });
});

describe("scheda tecnica con dati", () => {
  it("token valido solo per quell'auto e prima della scadenza", () => {
    const t = creaToken("audi-a1", 1_000, "k");
    expect(verificaToken("audi-a1", t, 2_000, "k")).toBe(true);
    expect(verificaToken("golf", t, 2_000, "k")).toBe(false);
    expect(verificaToken("audi-a1", t, 1_000 + 31 * 60_000, "k")).toBe(false);
    expect(verificaToken("audi-a1", t, 2_000, "altra")).toBe(false);
    expect(verificaToken("audi-a1", null, 2_000, "k")).toBe(false);
  });
});

describe("whatsapp", () => {
  it("messaggio con nome dell'auto e link", () => {
    const m = messaggioWhatsappAuto(
      { marca: "Audi", modello: "A1", versione: null, prezzo: 690000, km: 250400 },
      "https://x/auto/a1",
    );
    expect(m).toContain("Audi A1 (250.400 km, 6.900 €)");
    expect(m).toContain("https://x/auto/a1");
    expect(linkWhatsapp("393331234567", "ciao a te")).toBe("https://wa.me/393331234567?text=ciao%20a%20te");
  });
});
