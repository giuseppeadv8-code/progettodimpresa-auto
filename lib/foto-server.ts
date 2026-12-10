import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Legge i byte di una foto: dallo storage Supabase (URL assoluto) oppure dalla cartella public
 * (percorso che inizia con "/", come le foto di esempio in /demo).
 */
export async function leggiFoto(url: string | null | undefined, timeoutMs = 8000): Promise<Buffer | null> {
  if (!url) return null;
  try {
    if (url.startsWith("/")) {
      const pulito = path.normalize(url).replace(/^[\\/]+/, "");
      if (pulito.startsWith("..")) return null;
      return await readFile(path.join(process.cwd(), "public", pulito));
    }
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
  } catch {
    return null;
  }
}
