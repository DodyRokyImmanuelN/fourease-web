"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  pickerMediaAction,
  type PickerItem,
} from "@/app/admin/(panel)/media/actions";

export type { PickerItem };

/**
 * Tombol + jendela untuk memilih gambar dari Media. Gambar baru diunggah lewat
 * menu Media (dibuka di tab baru), lalu klik "Muat ulang".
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

  function open() {
    dialog.current?.showModal();
    load(1, true);
  }

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const closeOnBackdrop = (event: MouseEvent) => {
      if (event.target === element) element.close();
    };
    element.addEventListener("click", closeOnBackdrop);
    return () => element.removeEventListener("click", closeOnBackdrop);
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
            <a
              href="/admin/media"
              target="_blank"
              rel="noreferrer"
              className="text-brand font-semibold hover:underline"
            >
              Unggah di Media ↗
            </a>
            <button
              type="button"
              onClick={() => load(1, true)}
              className="hover:text-brand font-medium"
            >
              Muat ulang
            </button>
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
          {items.length === 0 && !pending ? (
            <p className="text-muted text-[14px]">
              Belum ada gambar. Unggah dulu di menu Media.
            </p>
          ) : null}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    dialog.current?.close();
                  }}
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
