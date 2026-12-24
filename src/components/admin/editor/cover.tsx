"use client";

import { useState } from "react";
import { MediaDialog, DropZone, type PickerItem } from "../media-picker";

export type Thumb = Pick<PickerItem, "id" | "url" | "alt">;

export function Cover({
  cover,
  open,
  setOpen,
  onChange,
}: {
  cover: Thumb | null;
  open: boolean;
  setOpen: (open: boolean) => void;
  onChange: (item: Thumb) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const choose = (next: File | null) => {
    setFile(next);
    setOpen(true);
  };
  return (
    <>
      {cover ? (
        <div id="sampul" className="cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover.url} alt={cover.alt} />
          <button
            type="button"
            className="button secondary"
            onClick={() => choose(null)}
          >
            Ganti foto
          </button>
        </div>
      ) : (
        <div id="sampul" className="cover-empty">
          <DropZone onFile={choose}>
            <b>Tambah foto sampul</b>
            <span>Pilih atau tarik fotonya ke sini</span>
          </DropZone>
          <button type="button" className="link" onClick={() => choose(null)}>
            Pakai foto yang sudah ada
          </button>
        </div>
      )}
      {open ? (
        <MediaDialog
          file={file}
          onClose={() => {
            setFile(null);
            setOpen(false);
          }}
          onSelect={(item) => {
            setFile(null);
            setOpen(false);
            onChange(item);
          }}
        />
      ) : null}
    </>
  );
}
