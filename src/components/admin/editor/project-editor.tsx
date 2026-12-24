"use client";

import { useState } from "react";
import { setHomeAction } from "@/app/admin/(panel)/content-actions";
import { CATEGORIES } from "@/content/constants";
import type { ProjectDraft, ProjectEditorData } from "@/content/projects";
import { GrowText } from "../grow-text";
import { Icon } from "../icons";
import { MediaDialog } from "../media-picker";
import { toast } from "../toast";
import { Cover, type Thumb } from "./cover";
import { CoverAltField, SlugField } from "./fields";
import { EditorShell, focusField } from "./shell";
import { useDraft } from "./use-draft";

const NEW: Omit<ProjectEditorData, "id"> = {
  revision: 0,
  live: false,
  changed: false,
  liveSlug: null,
  onHome: false,
  draft: {
    title: "",
    slug: "",
    summary: "",
    category: "website",
    industry: "",
    projectType: "",
    year: "",
    isConcept: false,
    challenge: "",
    solution: "",
    features: [],
    coverMediaId: null,
    galleryIds: [],
  },
};

const isBlank = (draft: ProjectDraft) =>
  !draft.coverMediaId &&
  draft.galleryIds.length === 0 &&
  [
    draft.title,
    draft.summary,
    draft.industry,
    draft.projectType,
    draft.year,
    draft.challenge,
    draft.solution,
    ...draft.features,
  ].every((text) => !text.trim());

export function ProjectEditor({
  project,
  cover: initialCover,
  gallery: initialGallery,
}: {
  project: ProjectEditorData | null;
  cover: Thumb | null;
  gallery: Thumb[];
}) {
  const data: Omit<ProjectEditorData, "id"> & { id?: string } = project ?? NEW;
  const { draft, update, flush, changed, state, saved } =
    useDraft<ProjectDraft>("portofolio", data, isBlank);
  const [cover, setCover] = useState(initialCover);
  const [gallery, setGallery] = useState(initialGallery);
  const [picking, setPicking] = useState(false);
  const [adding, setAdding] = useState(false);
  const [onHome, setOnHome] = useState(data.onHome);

  const missing = [
    draft.title.trim() ? null : { id: "judul", label: "Nama proyek" },
    draft.summary.trim() ? null : { id: "kalimat", label: "Kalimat singkat" },
    draft.coverMediaId ? null : { id: "sampul", label: "Foto sampul" },
  ].filter((item) => item !== null);

  function changeGallery(next: Thumb[]) {
    setGallery(next);
    update({ galleryIds: next.map((item) => item.id) });
  }

  const input = (
    key: "industry" | "projectType" | "year",
    label: string,
    placeholder: string,
  ) => (
    <label className="field">
      <span>{label}</span>
      <input
        value={draft[key]}
        maxLength={key === "year" ? 4 : 60}
        inputMode={key === "year" ? "numeric" : undefined}
        placeholder={placeholder}
        onChange={(event) =>
          update({
            [key]:
              key === "year"
                ? event.target.value.replace(/\D/g, "")
                : event.target.value,
          })
        }
      />
    </label>
  );

  return (
    <EditorShell
      kind="portofolio"
      live={data.live}
      liveSlug={data.liveSlug}
      changed={changed}
      state={state}
      missing={missing}
      flush={flush}
      saved={saved}
      onJump={(id) => (id === "sampul" ? setPicking(true) : focusField(id))}
      settings={
        <>
          {input("industry", "Industri", "Apotek")}
          {input("projectType", "Jenis", "Aplikasi desktop")}
          {input("year", "Tahun", "2026")}
          <SlugField
            kind="portofolio"
            slug={draft.slug}
            title={draft.title}
            live={data.live}
            onChange={(slug) => update({ slug })}
          />
          {cover ? (
            <CoverAltField
              cover={cover}
              onChange={(alt) => setCover({ ...cover, alt })}
            />
          ) : null}
          <label className="switch">
            <span>
              Proyek konsep
              <small>Diberi label bahwa ini bukan proyek klien</small>
            </span>
            <input
              type="checkbox"
              checked={draft.isConcept}
              onChange={(event) => update({ isConcept: event.target.checked })}
            />
          </label>
          {data.live ? (
            <label className="switch">
              <span>
                Tampil di beranda
                <small>
                  {onHome
                    ? "Pilih proyek lain untuk menggantinya"
                    : "Menggantikan proyek yang sekarang tampil"}
                </small>
              </span>
              <input
                type="checkbox"
                checked={onHome}
                disabled={onHome}
                onChange={async () => {
                  await flush();
                  const { id } = saved();
                  if (!id) return;
                  const result = await setHomeAction(id);
                  if (result.ok) setOnHome(true);
                  toast(
                    result.ok ? "Sekarang tampil di beranda" : result.error,
                  );
                }}
              />
            </label>
          ) : null}
        </>
      }
      confirm={
        <>
          {cover ? (
            <div className="framed peach">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover.url} alt="" />
            </div>
          ) : null}
          <h3>{draft.title}</h3>
          <p className="muted">{draft.summary}</p>
        </>
      }
    >
      <div className="choices" role="group" aria-label="Kategori">
        {CATEGORIES.map((category) => (
          <button
            key={category.value}
            type="button"
            aria-pressed={draft.category === category.value}
            onClick={() => update({ category: category.value })}
          >
            {category.label}
          </button>
        ))}
      </div>
      <GrowText
        id="judul"
        className="big-title"
        maxLength={120}
        value={draft.title}
        placeholder="Nama proyek"
        aria-label="Nama proyek"
        autoFocus={!project}
        onChange={(event) =>
          update({ title: event.target.value.replace(/\n/g, " ") })
        }
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          focusField("kalimat");
        }}
      />
      <GrowText
        id="kalimat"
        className="lead"
        rows={2}
        maxLength={300}
        value={draft.summary}
        placeholder="Satu atau dua kalimat: ini sistem apa, dan untuk siapa?"
        aria-label="Kalimat singkat"
        onChange={(event) =>
          update({ summary: event.target.value.replace(/\n/g, " ") })
        }
      />
      <Cover
        cover={cover}
        open={picking}
        setOpen={setPicking}
        onChange={(item) => {
          setCover(item);
          update({ coverMediaId: item.id });
        }}
      />
      {(
        [
          [
            "challenge",
            "Tantangan",
            "Apa yang menyulitkan klien sebelum ada sistem ini?",
          ],
          [
            "solution",
            "Solusi",
            "Apa yang kita buat, dan apa yang jadi lebih mudah?",
          ],
        ] as const
      ).map(([key, label, placeholder]) => (
        <section key={key} className="part">
          <h2>{label}</h2>
          <GrowText
            rows={2}
            maxLength={4000}
            value={draft[key]}
            placeholder={placeholder}
            aria-label={label}
            onChange={(event) => update({ [key]: event.target.value })}
          />
        </section>
      ))}
      <section className="part">
        <h2>Fitur utama</h2>
        <Features
          initial={data.draft.features}
          onChange={(features) => update({ features })}
        />
      </section>
      <section className="part">
        <h2>Galeri</h2>
        <div className="gallery">
          {gallery.map((item) => (
            <div key={item.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt={item.alt} />
              <button
                type="button"
                aria-label="Hapus foto dari galeri"
                onClick={() =>
                  changeGallery(gallery.filter((x) => x.id !== item.id))
                }
              >
                <Icon name="close" />
              </button>
            </div>
          ))}
          {gallery.length < 20 ? (
            <button
              type="button"
              className="add"
              onClick={() => setAdding(true)}
            >
              Tambah foto
            </button>
          ) : null}
        </div>
        {adding ? (
          <MediaDialog
            onClose={() => setAdding(false)}
            onSelect={(item) => {
              setAdding(false);
              if (!gallery.some((x) => x.id === item.id))
                changeGallery([...gallery, item]);
            }}
          />
        ) : null}
      </section>
    </EditorShell>
  );
}

type Row = { key: number; text: string };

/** Satu fitur per baris: Enter menambah, Backspace di baris kosong menghapus. */
function Features({
  initial,
  onChange,
}: {
  initial: string[];
  onChange: (features: string[]) => void;
}) {
  const [rows, setRows] = useState<Row[]>(() =>
    (initial.length > 0 ? initial : [""]).map((text, key) => ({ key, text })),
  );
  const [focus, setFocus] = useState<number | null>(null);

  function change(next: Row[]) {
    setRows(next);
    onChange(next.map((row) => row.text));
  }

  return (
    <ul className="features">
      {rows.map((row, index) => (
        <li key={row.key}>
          <GrowText
            value={row.text}
            maxLength={200}
            autoFocus={focus === row.key}
            placeholder="Tulis satu fitur, lalu tekan Enter"
            aria-label={`Fitur ${index + 1}`}
            onChange={(event) => {
              const [first = "", ...more] = event.target.value.split("\n");
              const base = Math.max(...rows.map((r) => r.key)) + 1;
              // Menempel beberapa baris sekaligus menjadi beberapa fitur.
              change(
                [
                  ...rows.slice(0, index),
                  { ...row, text: first },
                  ...more.map((text, i) => ({ key: base + i, text })),
                  ...rows.slice(index + 1),
                ].slice(0, 20),
              );
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (rows.length >= 20) return;
                const key = Math.max(...rows.map((r) => r.key)) + 1;
                setFocus(key);
                change([
                  ...rows.slice(0, index + 1),
                  { key, text: "" },
                  ...rows.slice(index + 1),
                ]);
              }
              if (event.key === "Backspace" && !row.text && rows.length > 1) {
                event.preventDefault();
                const list = event.currentTarget.closest("ul");
                change(rows.filter((r) => r !== row));
                requestAnimationFrame(() =>
                  list
                    ?.querySelectorAll("textarea")
                    [Math.max(0, index - 1)]?.focus(),
                );
              }
            }}
          />
        </li>
      ))}
    </ul>
  );
}
