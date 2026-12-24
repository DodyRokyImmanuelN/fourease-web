"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { IMAGE_ACCEPT, uploadMedia } from "@/components/admin/upload-media";

type Status = {
  name: string;
  progress: number;
  state: "antre" | "mengunggah" | "selesai" | "gagal";
  error?: string;
};

export function Uploader() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Status[]>([]);
  const [busy, setBusy] = useState(false);

  async function handle(files: FileList | null) {
    if (!files || files.length === 0) return;
    const list = [...files];
    setBusy(true);
    setItems(list.map((f) => ({ name: f.name, progress: 0, state: "antre" })));
    // Satu per satu, supaya server tidak mengolah banyak gambar sekaligus.
    for (const [index, file] of list.entries()) {
      const update = (patch: Partial<Status>) =>
        setItems((current) =>
          current.map((item, i) =>
            i === index ? { ...item, ...patch } : item,
          ),
        );
      update({ state: "mengunggah" });
      const result = await uploadMedia(file, "", (progress) =>
        update({ progress }),
      );
      update(
        result.ok
          ? { state: "selesai", progress: 100 }
          : { state: "gagal", error: result.error },
      );
    }
    setBusy(false);
    if (input.current) input.current.value = "";
    router.refresh();
  }

  return (
    <div className="border-line rounded-2xl border border-dashed bg-white p-6">
      <label className="block">
        <span className="font-semibold">Unggah gambar</span>
        <span className="text-muted mt-1 block text-[14px]">
          JPG, PNG, WebP, atau AVIF, maksimal 10 MB per file. Gambar otomatis
          diperkecil, diubah ke WebP, dan data lokasi foto dihapus.
        </span>
        <input
          ref={input}
          type="file"
          accept={IMAGE_ACCEPT}
          multiple
          disabled={busy}
          onChange={(event) => handle(event.target.files)}
          className="file:bg-brand hover:file:bg-brand-dark mt-4 block w-full text-[14px] file:mr-4 file:rounded-lg file:border-0 file:px-4 file:py-2.5 file:font-semibold file:text-white"
        />
      </label>
      {items.length > 0 ? (
        <ul className="mt-5 space-y-2 text-[14px]">
          {items.map((item, index) => (
            <li key={`${item.name}-${index}`}>
              <div className="flex justify-between gap-4">
                <span className="truncate">{item.name}</span>
                <span
                  className={
                    item.state === "gagal"
                      ? "text-red-700"
                      : item.state === "selesai"
                        ? "text-brand"
                        : "text-muted"
                  }
                >
                  {item.state === "mengunggah"
                    ? `${item.progress}%`
                    : item.state}
                </span>
              </div>
              {item.error ? (
                <p className="text-[13px] text-red-700">{item.error}</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
