import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { connection } from "next/server";
import { FILE_NAME_PATTERN, mediaDir, mediaPath } from "@/media/service";

/**
 * Menyajikan gambar dari folder media. Nama file acak dan tidak pernah berubah,
 * jadi browser boleh menyimpannya selama setahun.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/media/[file]">,
) {
  await connection();
  const { file } = await params;
  if (!FILE_NAME_PATTERN.test(file)) {
    return new Response("Tidak ditemukan", { status: 404 });
  }
  const filePath = mediaPath(mediaDir(), file);
  let size: number;
  try {
    size = (await stat(filePath)).size;
  } catch {
    return new Response("Tidak ditemukan", { status: 404 });
  }
  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream;
  return new Response(stream, {
    headers: {
      "Content-Type": "image/webp",
      "Content-Length": String(size),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
