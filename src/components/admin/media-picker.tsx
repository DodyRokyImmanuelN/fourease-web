"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import {
  pickerMediaAction,
  setAltAction,
  type PickerItem,
} from "@/app/admin/(panel)/media/actions";
import { Dialog } from "./dialog";
import { IMAGE_ACCEPT, uploadMedia } from "./upload-media";

export type { PickerItem };

/** Foto pertama yang ditarik ke sebuah kotak, kalau ada. */
export function droppedImage(event: DragEvent): File | null {
  event.preventDefault();
  return (
    [...event.dataTransfer.files].find((f) => f.type.startsWith("image/")) ??
    null
  );
}

/** Jendela memilih foto: unggah yang baru, atau pakai yang sudah ada. */
export function MediaDialog({
  file = null,
  onSelect,
  onClose,
}: {
  /** Foto yang sudah ditarik ke halaman, langsung diunggah. */
  file?: File | null;
  onSelect: (item: PickerItem) => void;
  onClose: () => void;
}) {
  const [items, setItems] = useState<PickerItem[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [upload, setUpload] = useState<File | null>(file);

  useEffect(() => {
    let active = true;
    void pickerMediaAction(1).then((result) => {
      if (!active) return;
      setItems(result.items);
      setHasMore(result.hasMore);
      setPage(1);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  async function more() {
    setLoading(true);
    const result = await pickerMediaAction(page + 1);
    setItems((current) => [...current, ...result.items]);
    setHasMore(result.hasMore);
    setPage(page + 1);
    setLoading(false);
  }

  return (
    <Dialog title="Pilih foto" onClose={onClose}>
      {upload ? (
        <Upload
          key={`${upload.name}-${upload.lastModified}`}
          file={upload}
          onDone={onSelect}
          onCancel={() => setUpload(null)}
        />
      ) : (
        <>
          <DropZone small onFile={setUpload}>
            <b>Unggah foto baru</b>
            <span>Pilih atau tarik fotonya ke sini. Maksimal 10 MB.</span>
          </DropZone>
          {items.length > 0 ? (
            <p className="picker-title">Atau pakai yang sudah ada</p>
          ) : null}
          <div className="picker">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                aria-label={item.alt || item.originalName}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.url} alt="" loading="lazy" />
              </button>
            ))}
          </div>
          {loading ? <p className="muted">Memuat…</p> : null}
          {hasMore && !loading ? (
            <button
              type="button"
              className="button secondary full"
              onClick={() => void more()}
            >
              Muat lebih banyak
            </button>
          ) : null}
        </>
      )}
    </Dialog>
  );
}

export function DropZone({
  id,
  small = false,
  onFile,
  children,
}: {
  id?: string;
  small?: boolean;
  onFile: (file: File) => void;
  children: React.ReactNode;
}) {
  const [over, setOver] = useState(false);
  return (
    <label
      id={id}
      className={`drop ${small ? "small" : ""} ${over ? "over" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        setOver(false);
        const file = droppedImage(event);
        if (file) onFile(file);
      }}
    >
      <input
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onFile(file);
        }}
      />
      {children}
    </label>
  );
}

function Upload({
  file,
  onDone,
  onCancel,
}: {
  file: File;
  onDone: (item: PickerItem) => void;
  onCancel: () => void;
}) {
  const [url, setUrl] = useState("");
  const [progress, setProgress] = useState(0);
  const [item, setItem] = useState<PickerItem | null>(null);
  const [error, setError] = useState("");
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // Mode development menjalankan efek dua kali; unggahannya cukup sekali.
    if (!started.current) {
      started.current = true;
      void uploadMedia(file, "", setProgress).then((result) => {
        if (result.ok) setItem(result.item);
        else setError(result.error);
      });
    }
    const preview = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(preview);
    return () => URL.revokeObjectURL(preview);
  }, [file]);

  async function use() {
    if (!item) return;
    setBusy(true);
    if (alt.trim()) await setAltAction(item.id, alt);
    onDone({ ...item, alt: alt.trim() });
  }

  return (
    <form
      className="upload"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void use();
      }}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" />
      ) : null}
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : (
        <label className="field">
          <span>Keterangan foto</span>
          <input
            value={alt}
            maxLength={300}
            autoFocus
            placeholder="Contoh: kasir melayani pembeli"
            onChange={(event) => setAlt(event.target.value)}
          />
          <small>Opsional. Dibaca Google dan pembaca layar.</small>
        </label>
      )}
      <div className="actions">
        <button type="button" className="button secondary" onClick={onCancel}>
          Pilih foto lain
        </button>
        {error ? null : (
          <button className="button" disabled={!item || busy}>
            {item
              ? "Pakai foto ini"
              : progress < 100
                ? `Mengunggah ${progress}%`
                : "Memproses…"}
          </button>
        )}
      </div>
    </form>
  );
}
