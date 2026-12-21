import { MediaInputError, MAX_UPLOAD_BYTES } from "@/media/process";
import { mediaDir, saveMedia } from "@/media/service";
import { currentSession, requestInfo } from "@/server/auth/session";
import { getDb } from "@/server/db";

/**
 * Upload gambar dari halaman admin Media. Dibuat sebagai rute khusus (bukan server
 * action) supaya batas 10 MB hanya berlaku di sini, sementara formulir publik
 * tetap dibatasi 1 MB.
 */
function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  // Proteksi CSRF: permintaan harus datang dari halaman di domain yang sama.
  const origin = request.headers.get("origin");
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) {
    return json({ error: "Permintaan ditolak." }, 403);
  }

  const session = await currentSession();
  if (!session) return json({ error: "Sesi habis. Silakan login lagi." }, 401);

  const length = Number(request.headers.get("content-length"));
  if (!length) return json({ error: "Ukuran file tidak diketahui." }, 411);
  // Ruang tambahan untuk data formulir di sekitar file.
  if (length > MAX_UPLOAD_BYTES + 64 * 1024) {
    return json({ error: "Ukuran gambar maksimal 10 MB." }, 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "Data unggahan tidak valid." }, 400);
  }
  const file = form.get("file");
  const alt = form.get("alt");
  if (!(file instanceof File)) return json({ error: "Pilih gambar." }, 400);
  if (file.size > MAX_UPLOAD_BYTES) {
    return json({ error: "Ukuran gambar maksimal 10 MB." }, 413);
  }

  try {
    const item = await saveMedia(getDb(), mediaDir(), {
      data: Buffer.from(await file.arrayBuffer()),
      originalName: file.name,
      alt: typeof alt === "string" ? alt : "",
      userId: session.user.id,
      ip: (await requestInfo()).ip,
    });
    return json({ item }, 201);
  } catch (error) {
    if (error instanceof MediaInputError) {
      return json({ error: error.message }, 400);
    }
    console.error("[media] gagal menyimpan gambar:", error);
    return json({ error: "Gagal menyimpan gambar. Coba lagi." }, 500);
  }
}
