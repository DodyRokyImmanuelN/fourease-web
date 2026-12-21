"use client";

import { useActionState, useState } from "react";
import {
  MediaPicker,
  MediaThumb,
  type PickerItem,
} from "@/components/admin/media-picker";
import { inputClass } from "@/components/admin/page-title";
import { Alert, SubmitButton } from "@/components/admin/ui";
import { CATEGORIES, slugify } from "@/content/constants";
import type { AdminProject } from "@/content/projects";
import { saveProjectAction, type ProjectFormState } from "./actions";

type Thumb = Pick<PickerItem, "id" | "url" | "alt">;

export function ProjectForm({
  project,
  cover: initialCover,
  gallery: initialGallery,
}: {
  project: AdminProject | null;
  cover: Thumb | null;
  gallery: Thumb[];
}) {
  const [state, action] = useActionState<ProjectFormState, FormData>(
    saveProjectAction,
    {},
  );
  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [cover, setCover] = useState<Thumb | null>(initialCover);
  const [gallery, setGallery] = useState<Thumb[]>(initialGallery);

  return (
    <form action={action} className="space-y-8">
      {project ? <input type="hidden" name="id" value={project.id} /> : null}
      <input type="hidden" name="coverMediaId" value={cover?.id ?? ""} />
      <input
        type="hidden"
        name="galleryIds"
        value={gallery.map((g) => g.id).join(",")}
      />
      {state.error ? <Alert>{state.error}</Alert> : null}

      <section className="border-line space-y-5 rounded-2xl border bg-white p-6">
        <h2 className="text-[17px] font-bold">Informasi utama</h2>
        <label className="block">
          <span className="text-[14px] font-semibold">Judul proyek</span>
          <input
            name="title"
            required
            maxLength={120}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (!slugTouched) setSlug(slugify(event.target.value));
            }}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-[14px] font-semibold">Alamat halaman</span>
          <div className="mt-1.5 flex items-center gap-1 text-[14px]">
            <span className="text-muted">fourease.my.id/portofolio/</span>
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
        <label className="block">
          <span className="text-[14px] font-semibold">
            Ringkasan (1–2 kalimat)
          </span>
          <textarea
            name="summary"
            required
            maxLength={300}
            rows={2}
            defaultValue={project?.summary}
            className={inputClass}
          />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="text-[14px] font-semibold">Kategori</span>
            <select
              name="category"
              defaultValue={project?.category ?? "website"}
              className={inputClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[14px] font-semibold">Industri</span>
            <input
              name="industry"
              maxLength={60}
              placeholder="Apotek"
              defaultValue={project?.industry}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-[14px] font-semibold">Jenis</span>
            <input
              name="projectType"
              maxLength={60}
              placeholder="Aplikasi desktop"
              defaultValue={project?.projectType}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-[14px] font-semibold">Tahun</span>
            <input
              name="year"
              inputMode="numeric"
              maxLength={4}
              placeholder="2026"
              defaultValue={project?.year ?? ""}
              className={inputClass}
            />
          </label>
        </div>
        <label className="flex items-start gap-3 text-[15px]">
          <input
            type="checkbox"
            name="isConcept"
            defaultChecked={project?.isConcept}
            className="accent-brand mt-1 size-4"
          />
          <span>
            <strong>Proyek konsep</strong>
            <span className="text-muted block text-[14px]">
              Dibuat untuk menunjukkan kemampuan, bukan proyek klien. Di website
              akan diberi label &ldquo;Proyek konsep&rdquo;.
            </span>
          </span>
        </label>
      </section>

      <section className="border-line space-y-5 rounded-2xl border bg-white p-6">
        <h2 className="text-[17px] font-bold">Cerita proyek</h2>
        <label className="block">
          <span className="text-[14px] font-semibold">
            Tantangan / masalah klien
          </span>
          <textarea
            name="challenge"
            maxLength={4000}
            rows={5}
            defaultValue={project?.challenge}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-[14px] font-semibold">
            Solusi yang kami buat
          </span>
          <textarea
            name="solution"
            maxLength={4000}
            rows={5}
            defaultValue={project?.solution}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-[14px] font-semibold">
            Fitur utama (satu per baris)
          </span>
          <textarea
            name="features"
            rows={5}
            defaultValue={project?.features.join("\n")}
            className={inputClass}
          />
        </label>
      </section>

      <section className="border-line space-y-5 rounded-2xl border bg-white p-6">
        <h2 className="text-[17px] font-bold">Gambar</h2>
        <div>
          <p className="text-[14px] font-semibold">
            Gambar sampul (wajib sebelum terbit)
          </p>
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
        <div>
          <p className="text-[14px] font-semibold">
            Galeri (opsional, maksimal 20)
          </p>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            {gallery.map((item) => (
              <MediaThumb
                key={item.id}
                item={item}
                onRemove={() =>
                  setGallery((g) => g.filter((x) => x.id !== item.id))
                }
              />
            ))}
            {gallery.length < 20 ? (
              <MediaPicker
                label="Tambah ke galeri"
                onSelect={(item) =>
                  setGallery((g) =>
                    g.some((x) => x.id === item.id) ? g : [...g, item],
                  )
                }
              />
            ) : null}
          </div>
        </div>
      </section>

      <section className="border-line space-y-5 rounded-2xl border bg-white p-6">
        <h2 className="text-[17px] font-bold">Tampilan di website</h2>
        <label className="flex items-start gap-3 text-[15px]">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={project?.featured ?? true}
            className="accent-brand mt-1 size-4"
          />
          <span>
            <strong>Unggulan</strong>
            <span className="text-muted block text-[14px]">
              Tampil di beranda (maksimal 3 proyek unggulan teratas).
            </span>
          </span>
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="text-[14px] font-semibold">
              Urutan (angka kecil tampil lebih dulu)
            </span>
            <input
              name="sortOrder"
              inputMode="numeric"
              defaultValue={project?.sortOrder ?? 0}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-[14px] font-semibold">Status</span>
            <select
              name="status"
              defaultValue={project?.status ?? "draft"}
              className={inputClass}
            >
              <option value="draft">Draf (belum tampil)</option>
              <option value="published">Terbit (tampil di website)</option>
            </select>
          </label>
        </div>
      </section>

      <SubmitButton pendingText="Menyimpan...">Simpan</SubmitButton>
    </form>
  );
}
