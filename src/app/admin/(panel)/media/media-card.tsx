"use client";

import { useActionState, useState } from "react";
import {
  deleteMediaAction,
  updateAltAction,
  type MediaActionState,
} from "./actions";

export type MediaCardData = {
  id: string;
  url: string;
  originalName: string;
  alt: string;
  dimensions: string;
  size: string;
};

const initial: MediaActionState = {};

export function MediaCard({ item }: { item: MediaCardData }) {
  const [state, action, pending] = useActionState(updateAltAction, initial);
  const [deleteState, deleteAction] = useActionState(
    deleteMediaAction,
    initial,
  );
  const [copied, setCopied] = useState(false);
  return (
    <li className="border-line overflow-hidden rounded-xl border bg-white">
      <a href={item.url} target="_blank" rel="noreferrer">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.url}
          alt={item.alt}
          loading="lazy"
          className="bg-sand aspect-[4/3] w-full object-cover"
        />
      </a>
      <div className="space-y-3 p-4 text-[13px]">
        <div>
          <p className="truncate font-semibold" title={item.originalName}>
            {item.originalName}
          </p>
          <p className="text-muted">
            {item.dimensions} · {item.size}
          </p>
        </div>
        <form action={action} className="space-y-1.5">
          <input type="hidden" name="id" value={item.id} />
          <label className="block">
            <span className="font-medium">
              Teks alternatif{" "}
              {item.alt ? null : (
                <span className="text-amber-700">(belum diisi)</span>
              )}
            </span>
            <textarea
              name="alt"
              defaultValue={item.alt}
              rows={2}
              maxLength={300}
              placeholder="Jelaskan isi gambar, misalnya: Layar kasir apotek dengan daftar obat"
              className="border-line focus:border-brand mt-1 block w-full rounded-lg border px-2.5 py-1.5 outline-none"
            />
          </label>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={pending}
              className="border-line hover:bg-sage rounded-md border px-2.5 py-1 font-medium disabled:opacity-60"
            >
              {pending ? "Menyimpan..." : "Simpan"}
            </button>
            {state.success ? (
              <span className="text-brand">{state.success}</span>
            ) : null}
            {state.error ? (
              <span className="text-red-700">{state.error}</span>
            ) : null}
          </div>
        </form>
        <div className="border-line flex items-center justify-between border-t pt-3">
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(
                new URL(item.url, window.location.origin).toString(),
              );
              setCopied(true);
            }}
            className="hover:text-brand font-medium"
          >
            {copied ? "URL tersalin" : "Salin URL"}
          </button>
          <form
            action={deleteAction}
            onSubmit={(event) => {
              if (!window.confirm("Hapus gambar ini? Tidak bisa dibatalkan."))
                event.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={item.id} />
            <button
              type="submit"
              className="font-medium text-red-700 hover:underline"
            >
              Hapus
            </button>
          </form>
        </div>
        {deleteState.error ? (
          <p role="alert" className="text-red-700">
            {deleteState.error}
          </p>
        ) : null}
      </div>
    </li>
  );
}
