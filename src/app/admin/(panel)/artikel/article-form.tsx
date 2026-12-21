"use client";

import { useActionState, useState } from "react";
import {
  MediaPicker,
  MediaThumb,
  type PickerItem,
} from "@/components/admin/media-picker";
import { inputClass } from "@/components/admin/page-title";
import { RichEditor } from "@/components/admin/rich-editor";
import { Alert, SubmitButton } from "@/components/admin/ui";
import { slugify } from "@/content/constants";
import type { AdminArticle } from "@/content/articles";
import { EMPTY_DOC } from "@/content/doc";
import { saveArticleAction, type ArticleFormState } from "./actions";

type Thumb = Pick<PickerItem, "id" | "url" | "alt">;

export function ArticleForm({
  article,
  cover: initialCover,
}: {
  article: AdminArticle | null;
  cover: Thumb | null;
}) {
  const [state, action] = useActionState<ArticleFormState, FormData>(
    saveArticleAction,
    {},
  );
  const [title, setTitle] = useState(article?.title ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(article));
  const [cover, setCover] = useState<Thumb | null>(initialCover);
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? "");

  return (
    <form action={action} className="space-y-6">
      {article ? <input type="hidden" name="id" value={article.id} /> : null}
      <input type="hidden" name="coverMediaId" value={cover?.id ?? ""} />
      {state.error ? <Alert>{state.error}</Alert> : null}

      <label className="block">
        <span className="text-[14px] font-semibold">Judul</span>
        <input
          name="title"
          required
          maxLength={160}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (!slugTouched) setSlug(slugify(event.target.value));
          }}
          className={`${inputClass} text-[20px] font-bold`}
        />
      </label>
      <label className="block">
        <span className="text-[14px] font-semibold">Alamat halaman</span>
        <div className="mt-1.5 flex items-center gap-1 text-[14px]">
          <span className="text-muted">fourease.my.id/artikel/</span>
          <input
            name="slug"
            required
            maxLength={80}
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value.toLowerCase());
            }}
            className="border-line focus:border-brand min-w-0 flex-1 rounded-lg border px-2.5 py-1.5 outline-none"
          />
        </div>
      </label>

      <div>
        <span className="text-[14px] font-semibold">Isi tulisan</span>
        <div className="mt-1.5">
          <RichEditor
            name="content"
            initialContent={article?.content ?? EMPTY_DOC}
            placeholder="Mulai menulis. Pakai tombol Subjudul untuk membagi tulisan menjadi beberapa bagian."
          />
        </div>
      </div>

      <label className="block">
        <span className="text-[14px] font-semibold">
          Ringkasan{" "}
          <span className="text-muted font-normal">({excerpt.length}/300)</span>
        </span>
        <span className="text-muted block text-[13px]">
          Tampil di daftar artikel dan hasil pencarian Google. Wajib sebelum
          terbit.
        </span>
        <textarea
          name="excerpt"
          maxLength={300}
          rows={3}
          value={excerpt}
          onChange={(event) => setExcerpt(event.target.value)}
          className={inputClass}
        />
      </label>

      <div>
        <p className="text-[14px] font-semibold">Gambar sampul</p>
        <div className="mt-2 flex flex-wrap items-end gap-3">
          {cover ? (
            <MediaThumb item={cover} onRemove={() => setCover(null)} />
          ) : null}
          <MediaPicker
            label={cover ? "Ganti sampul" : "Pilih sampul"}
            onSelect={(item) => setCover(item)}
          />
        </div>
      </div>

      <div className="border-line flex flex-wrap items-end gap-4 border-t pt-6">
        <label className="block">
          <span className="text-[14px] font-semibold">Status</span>
          <select
            name="status"
            defaultValue={article?.status ?? "draft"}
            className={inputClass}
          >
            <option value="draft">Draf (belum tampil)</option>
            <option value="published">Terbit (tampil di website)</option>
          </select>
        </label>
        <SubmitButton pendingText="Menyimpan...">Simpan</SubmitButton>
      </div>
    </form>
  );
}
