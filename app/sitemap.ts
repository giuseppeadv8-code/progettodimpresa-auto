import type { MetadataRoute } from "next";
import { autoPubbliche } from "@/lib/auto/repository";
import { urlAssoluto } from "@/lib/config";

/** Le vendute restano online ma escono dalla sitemap dopo 60 giorni (domanda aperta 13). */
const GIORNI_VENDUTE_IN_SITEMAP = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const auto = await autoPubbliche(); // le bozze non arrivano mai qui
  const limite = Date.now() - GIORNI_VENDUTE_IN_SITEMAP * 86_400_000;
  const visibili = auto.filter(
    (a) => a.stato !== "venduta" || (a.venduta_il && new Date(a.venduta_il).getTime() > limite),
  );
  const ultima = visibili.map((a) => a.modificata_il).sort().at(-1);

  return [
    { url: urlAssoluto("/"), lastModified: ultima, changeFrequency: "weekly", priority: 1 },
    { url: urlAssoluto("/auto"), lastModified: ultima, changeFrequency: "daily", priority: 0.9 },
    { url: urlAssoluto("/valuta-la-tua-auto"), changeFrequency: "monthly", priority: 0.7 },
    { url: urlAssoluto("/contatti"), changeFrequency: "yearly", priority: 0.5 },
    ...visibili.map((a) => ({
      url: urlAssoluto(`/auto/${a.slug}`),
      lastModified: a.modificata_il,
      changeFrequency: "weekly" as const,
      priority: a.stato === "venduta" ? 0.3 : 0.8,
    })),
  ];
}
