/**
 * Ridimensiona e comprime una foto nel browser prima del caricamento:
 * l'originale da 10 MB del telefono non lascia mai il dispositivo.
 */

export const LATO_MASSIMO = 2000;
const QUALITA_WEBP = 0.82;
const QUALITA_JPEG = 0.85;

export function misureRidotte(larghezza: number, altezza: number, massimo = LATO_MASSIMO) {
  const scala = Math.min(1, massimo / Math.max(larghezza, altezza));
  return { larghezza: Math.round(larghezza * scala), altezza: Math.round(altezza * scala) };
}

export async function preparaFoto(
  file: File,
  massimo = LATO_MASSIMO,
): Promise<{ blob: Blob; larghezza: number; altezza: number; estensione: "webp" | "jpg" }> {
  // imageOrientation: rispetta la rotazione EXIF delle foto scattate in verticale/orizzontale
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const { larghezza, altezza } = misureRidotte(bmp.width, bmp.height, massimo);
  const canvas = document.createElement("canvas");
  canvas.width = larghezza;
  canvas.height = altezza;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Il browser non riesce a elaborare la foto");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, larghezza, altezza);
  bmp.close();

  const toBlob = (tipo: string, q: number) =>
    new Promise<Blob | null>((ok) => canvas.toBlob(ok, tipo, q));

  const webp = await toBlob("image/webp", QUALITA_WEBP);
  if (webp && webp.type === "image/webp") return { blob: webp, larghezza, altezza, estensione: "webp" };
  // Safari vecchi non codificano WebP: ripiego su JPEG compresso.
  const jpeg = await toBlob("image/jpeg", QUALITA_JPEG);
  if (!jpeg) throw new Error("Compressione della foto non riuscita");
  return { blob: jpeg, larghezza, altezza, estensione: "jpg" };
}
