import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { leggiFoto } from "@/lib/foto-server";

const CARTELLA = path.join(process.cwd(), "assets/fonts");

export async function fontOg() {
  const [r, b] = await Promise.all([
    readFile(path.join(CARTELLA, "PlusJakartaSans-500.woff")),
    readFile(path.join(CARTELLA, "PlusJakartaSans-700.woff")),
  ]);
  return [
    { name: "Plus Jakarta Sans", data: r, weight: 500 as const, style: "normal" as const },
    { name: "Plus Jakarta Sans", data: b, weight: 700 as const, style: "normal" as const },
  ];
}

/** Le foto sono WebP: per l'anteprima si convertono in JPEG (data URL). */
export async function fotoPerOg(url: string | null | undefined, larghezza: number, altezza: number) {
  const input = await leggiFoto(url, 6000);
  if (!input) return null;
  try {
    const jpeg = await sharp(input)
      .resize(larghezza, altezza, { fit: "cover" })
      .jpeg({ quality: 82 })
      .toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function simboloOg() {
  const png = await readFile(path.join(process.cwd(), "public/brand/simbolo-p.png"));
  return `data:image/png;base64,${png.toString("base64")}`;
}
