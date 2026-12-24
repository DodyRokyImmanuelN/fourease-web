"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  pickerMediaAction,
  type PickerItem,
} from "@/app/admin/(panel)/media/actions";
import { IMAGE_ACCEPT, uploadMedia } from "./upload-media";

export type { PickerItem };

/**
 * Tombol + jendela untuk mengunggah gambar baru langsung dari formulir, atau
 * memilih gambar yang pernah diunggah.
 */
export function MediaPicker({
  label = "Pilih gambar",
  onSelect,
}: {
  label?: string;
  onSelect: (item: PickerItem) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<PickerItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [pending, startTransition] = useTransition();

  function load(nextPage: number, replace: boolean) {
    startTransition(async () => {
      const result = await pickerMediaAction(nextPage);
      setItems((current) =>
        replace ? result.items : [...current, ...result.items],
      );
      setHasMore(result.hasMore);
      setPage(nextPage);
    });
  }

  function choose(item: PickerItem) {
    onSelect(item);
    dialog.current?.close();
  }

  function open() {
    dialog.current?.showModal();
    load(1, true);
  }

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    // Tutup hanya kalau tekanan dimulai dan berakhir di luar jendela, supaya
    // memblok teks sampai keluar jendela tidak ikut menutupnya.
    let startedOutside = false;
    const onDown = (event: PointerEvent) => {
      startedOutside = event.target === element;
    };
    const onClick = (event: MouseEvent) => {
      if (startedOutside && event.target === element) element.close();
    };
    element.addEventListener("pointerdown", onDown);
    element.addEventListener("click", onClick);
    return () => {
      element.removeEventListener("pointerdown", onDown);
      element.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="border-line hover:bg-sage rounded-lg border bg-white px-3.5 py-2 text-[14px] font-semibold"
      >
        {label}
      </button>
      <dialog
        ref={dialog}
        className="m-auto w-[min(900px,calc(100vw-32px))] rounded-2xl p-0 backdrop:bg-black/40"
      >
        <div className="border-line flex items-center justify-between gap-4 border-b px-5 py-4">
          <p className="font-bold">Pilih gambar</p>
          <div className="flex items-center gap-3 text-[14px]">
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="border-line rounded-md border px-2.5 py-1 font-medium"
            >
              Tutup
            </button>
          </div>
        </div>
        <div className="max-h-[65vh] overflow-y-auto p-5">
          <UploadNew onUploaded={choose} />
          {items.length > 0 ? (
            <p className="mt-6 mb-3 text-[14px] font-semibold">
              Atau pakai gambar yang pernah diunggah
            </p>
          ) : null}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => choose(item)}
                  className="border-line hover:border-brand block w-full overflow-hidden rounded-lg border text-left"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.alt}
                    loading="lazy"
                    className="bg-sand aspect-[4/3] w-full object-cover"
                  />
                  <span className="block truncate px-2 py-1.5 text-[12px]">
                    {item.originalName}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {pending ? (
            <p className="text-muted mt-4 text-[14px]">Memuat...</p>
          ) : null}
          {hasMore && !pending ? (
            <button
              type="button"
              onClick={() => load(page + 1, false)}
              className="border-line hover:bg-sage mt-5 rounded-lg border px-4 py-2 text-[14px] font-semibold"
            >
              Muat lebih banyak
            </button>
          ) : null}
        </div>
      </dialog>
    </>
  );
}

/**
 * Unggah gambar baru. Jendela ini berada di dalam formulir artikel, jadi isiannya
 * tidak diberi name dan Enter tidak boleh ikut mengirim formulir itu.
 */
function UploadNew({ onUploaded }: { onUploaded: (item: PickerItem) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ data: File; url: string } | null>(null);
  const [alt, setAlt] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");

  function reset(next: File | null) {
    if (file) URL.revokeObjectURL(file.url);
    setFile(next ? { data: next, url: URL.createObjectURL(next) } : null);
    setAlt("");
    setError("");
    if (!next && input.current) input.current.value = "";
  }

  async function submit() {
    if (!file || progress !== null) return;
    setError("");
    setProgress(0);
    const result = await uploadMedia(file.data, alt, setProgress);
    setProgress(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    reset(null);
    onUploaded(result.item);
  }

  return (
    <div className="border-line rounded-xl border border-dashed p-4 text-[14px]">
      <label className="block">
        <span className="font-semibold">Unggah gambar baru</span>
        <span className="text-muted block text-[13px]">
          JPG, PNG, WebP, atau AVIF, maksimal 10 MB.
        </span>
        <input
          ref={input}
          type="file"
          accept={IMAGE_ACCEPT}
          disabled={progress !== null}
          onChange={(event) => reset(event.target.files?.[0] ?? null)}
          className="file:bg-brand hover:file:bg-brand-dark mt-3 block w-full file:mr-4 file:rounded-lg file:border-0 file:px-4 file:py-2 file:font-semibold file:text-white"
        />
      </label>
      {file ? (
        <div className="mt-4 flex flex-wrap items-end gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={file.url}
            alt=""
            className="bg-sand aspect-[4/3] w-32 rounded-lg object-cover"
          />
          <label className="min-w-[220px] flex-1">
            <span className="font-medium">Teks alternatif</span>
            <span className="text-muted block text-[13px]">
              Jelaskan isi gambar, untuk Google dan pembaca layar.
            </span>
            <input
              value={alt}
              maxLength={300}
              disabled={progress !== null}
              onChange={(event) => setAlt(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                void submit();
              }}
              className="border-line focus:border-brand mt-1.5 block w-full rounded-lg border px-3 py-2 outline-none"
            />
          </label>
          <button
            type="button"
            disabled={progress !== null}
            onClick={() => void submit()}
            className="bg-brand hover:bg-brand-dark rounded-lg px-4 py-2.5 font-semibold text-white disabled:opacity-60"
          >
            {progress === null
              ? "Unggah dan pakai"
              : progress < 100
                ? `Mengunggah ${progress}%`
                : "Memproses..."}
          </button>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="mt-3 text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Pratinjau kecil gambar yang sudah dipilih. */
export function MediaThumb({
  item,
  onRemove,
}: {
  item: { url: string; alt: string };
  onRemove?: () => void;
}) {
  return (
    <div className="border-line relative w-40 overflow-hidden rounded-lg border bg-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.url}
        alt={item.alt}
        className="aspect-[4/3] w-full object-cover"
      />
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          className="absolute top-1.5 right-1.5 rounded-md bg-white/90 px-2 py-0.5 text-[12px] font-semibold text-red-700 shadow"
        >
          Lepas
        </button>
      ) : null}
    </div>
  );
}
