import sharp from "sharp";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_DIMENSION = 2400;
const MAX_INPUT_PIXELS = 60_000_000;
const ACCEPTED = new Set(["jpeg", "png", "webp", "avif", "gif", "tiff"]);

export class MediaInputError extends Error {
  override name = "MediaInputError";
}

export type ProcessedImage = {
  data: Buffer;
  width: number;
  height: number;
};

/**
 * Olah gambar unggahan sebelum disimpan:
 * - jenis file dicek dari isinya (bukan dari nama atau keterangan browser);
 * - SVG ditolak karena bisa berisi skrip;
 * - diputar sesuai orientasi foto HP, lalu diperkecil maksimal 2400 px;
 * - disimpan sebagai WebP, dan semua metadata (termasuk lokasi GPS) dibuang.
 */
export async function processImage(input: Buffer): Promise<ProcessedImage> {
  if (input.length === 0) throw new MediaInputError("File kosong.");
  if (input.length > MAX_UPLOAD_BYTES)
    throw new MediaInputError("Ukuran gambar maksimal 10 MB.");

  let format: string | undefined;
  try {
    const meta = await sharp(input, {
      limitInputPixels: MAX_INPUT_PIXELS,
    }).metadata();
    format = meta.format;
  } catch {
    throw new MediaInputError(
      "File bukan gambar yang bisa dibaca. Gunakan JPG, PNG, WebP, atau AVIF.",
    );
  }
  if (format === "svg")
    throw new MediaInputError("File SVG tidak diterima. Gunakan PNG atau JPG.");
  if (!format || !ACCEPTED.has(format)) {
    throw new MediaInputError(
      "Format gambar tidak didukung. Gunakan JPG, PNG, WebP, atau AVIF.",
    );
  }

  try {
    const { data, info } = await sharp(input, {
      limitInputPixels: MAX_INPUT_PIXELS,
    })
      .rotate()
      .resize({
        width: MAX_DIMENSION,
        height: MAX_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 4 })
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  } catch {
    throw new MediaInputError(
      "Gambar rusak atau terlalu besar (maksimal 60 megapiksel).",
    );
  }
}
