import type { PickerItem } from "@/app/admin/(panel)/media/actions";

export const IMAGE_ACCEPT =
  "image/jpeg,image/png,image/webp,image/avif,image/gif";

export type UploadResult =
  { ok: true; item: PickerItem } | { ok: false; error: string };

/** Unggah satu gambar ke Media. Memakai XHR supaya kemajuannya bisa ditampilkan. */
export function uploadMedia(
  file: File,
  alt: string,
  onProgress: (percent: number) => void,
): Promise<UploadResult> {
  return new Promise((resolve) => {
    const body = new FormData();
    body.append("file", file);
    body.append("alt", alt);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/admin/media/unggah");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable)
        onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      let data: { item?: PickerItem; error?: string } = {};
      try {
        data = JSON.parse(xhr.responseText) as typeof data;
      } catch {
        // Jawaban bukan JSON (misalnya dari proxy): pakai pesan umum di bawah.
      }
      resolve(
        xhr.status === 201 && data.item
          ? { ok: true, item: data.item }
          : { ok: false, error: data.error ?? `Gagal (kode ${xhr.status}).` },
      );
    };
    xhr.onerror = () =>
      resolve({ ok: false, error: "Koneksi terputus. Coba lagi." });
    xhr.send(body);
  });
}
