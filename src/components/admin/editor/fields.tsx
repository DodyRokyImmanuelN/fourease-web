"use client";

import { useState } from "react";
import { setAltAction } from "@/app/admin/(panel)/media/actions";
import { slugify } from "@/content/constants";
import type { ContentKind } from "@/app/admin/(panel)/content-actions";
import type { Thumb } from "./cover";

export function SlugField({
  kind,
  slug,
  title,
  live,
  onChange,
}: {
  kind: ContentKind;
  slug: string;
  title: string;
  live: boolean;
  onChange: (slug: string) => void;
}) {
  const [text, setText] = useState(slug.startsWith("draf-") ? "" : slug);
  const auto = slugify(title);
  return (
    <label className="field">
      <span>Alamat halaman</span>
      <input
        value={text}
        maxLength={80}
        placeholder={auto || "dibuat dari judul"}
        onChange={(event) => {
          setText(event.target.value.toLowerCase());
          onChange(slugify(event.target.value));
        }}
        onBlur={() => setText(slugify(text))}
      />
      <small>
        fourease.my.id/{kind}/{slugify(text) || auto || "…"}
        {live
          ? ". Kalau diubah, tautan lama yang sudah dibagikan tidak bisa dibuka lagi."
          : ""}
      </small>
    </label>
  );
}

/** Keterangan foto tersimpan di fotonya, jadi disimpan terpisah dari tulisan. */
export function CoverAltField({
  cover,
  onChange,
}: {
  cover: Thumb;
  onChange: (alt: string) => void;
}) {
  const [error, setError] = useState("");
  return (
    <label className="field">
      <span>Keterangan foto sampul</span>
      <input
        value={cover.alt}
        maxLength={300}
        placeholder="Contoh: kasir melayani pembeli"
        onChange={(event) => onChange(event.target.value)}
        onBlur={() =>
          void setAltAction(cover.id, cover.alt)
            .then((result) => setError(result.error ?? ""))
            .catch(() => setError("Belum tersimpan. Coba lagi."))
        }
      />
      <small className={error ? "error" : undefined}>
        {error || "Dibaca Google dan pembaca layar."}
      </small>
    </label>
  );
}
