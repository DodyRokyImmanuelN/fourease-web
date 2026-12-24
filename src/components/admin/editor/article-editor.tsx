"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import { useMemo, useState } from "react";
import type { ArticleDraft, ArticleEditorData } from "@/content/articles";
import {
  excerptFrom,
  isEmptyDoc,
  sanitizeDoc,
  toPlainDoc,
  type Doc,
} from "@/content/doc";
import { GrowText } from "../grow-text";
import { Toolbar, editorExtensions } from "../toolbar";
import { Cover, type Thumb } from "./cover";
import { CoverAltField, SlugField } from "./fields";
import { EditorShell, focusField } from "./shell";
import { useDraft } from "./use-draft";

const NEW: Omit<ArticleEditorData, "id"> = {
  revision: 0,
  live: false,
  changed: false,
  liveSlug: null,
  draft: {
    title: "",
    slug: "",
    excerpt: "",
    content: { type: "doc", content: [] },
    coverMediaId: null,
  },
};

const isBlank = (draft: ArticleDraft) =>
  !draft.title.trim() &&
  !draft.excerpt.trim() &&
  !draft.coverMediaId &&
  isEmptyDoc(toDoc(draft.content));

/** Judul yang ikut tersalin dibuang, karena sudah ada di kolom judul. */
function withoutTitle(html: string): string {
  const page = new DOMParser().parseFromString(html, "text/html");
  const heading = page.querySelector("h1");
  const title = document.querySelector<HTMLTextAreaElement>("#judul")?.value;
  if (!heading || heading.textContent?.trim() !== title?.trim()) return html;
  heading.remove();
  return page.body.innerHTML;
}

function toDoc(content: unknown): Doc {
  try {
    return sanitizeDoc(content);
  } catch {
    return { type: "doc", content: [] };
  }
}

export function ArticleEditor({
  article,
  cover: initialCover,
}: {
  article: ArticleEditorData | null;
  cover: Thumb | null;
}) {
  const data: Omit<ArticleEditorData, "id"> & { id?: string } = article ?? NEW;
  const { draft, update, flush, changed, state, saved } =
    useDraft<ArticleDraft>("artikel", data, isBlank);
  const [cover, setCover] = useState(initialCover);
  const [picking, setPicking] = useState(false);
  const [excerpt, setExcerpt] = useState<string | null>(null);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: editorExtensions("Mulai menulis di sini"),
    // Dokumen tanpa paragraf tidak punya tempat untuk kursor.
    content: isEmptyDoc(data.draft.content)
      ? null
      : (data.draft.content as object),
    editorProps: {
      attributes: {
        id: "isi",
        class: "rich-editor rich-article",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "Isi tulisan",
      },
      transformPastedHTML: withoutTitle,
    },
    onUpdate: ({ editor: current }) =>
      update({ content: toPlainDoc(current.getJSON()) }),
  });

  const doc = useMemo(() => toDoc(draft.content), [draft.content]);
  const auto = useMemo(() => excerptFrom(doc), [doc]);
  const missing = [
    draft.title.trim() ? null : { id: "judul", label: "Judul" },
    draft.coverMediaId ? null : { id: "sampul", label: "Foto sampul" },
    isEmptyDoc(doc) ? { id: "isi", label: "Isi tulisan" } : null,
  ].filter((item) => item !== null);

  return (
    <EditorShell
      kind="artikel"
      live={data.live}
      liveSlug={data.liveSlug}
      changed={changed}
      state={state}
      missing={missing}
      flush={flush}
      saved={saved}
      onJump={(id) => {
        if (id === "sampul") setPicking(true);
        else if (id === "isi") {
          focusField("isi");
          editor?.view.focus();
        } else focusField(id);
      }}
      onPublish={() => {
        if (excerpt !== null) update({ excerpt });
      }}
      toolbar={<Toolbar editor={editor} />}
      settings={
        <>
          <label className="field">
            <span>Ringkasan</span>
            <textarea
              rows={4}
              maxLength={300}
              value={draft.excerpt}
              placeholder={auto || "Diambil dari kalimat pertama"}
              onChange={(event) => {
                setExcerpt(null);
                update({ excerpt: event.target.value });
              }}
            />
            <small>
              Tampil di Google dan daftar artikel. Kalau kosong, diambil dari
              kalimat pertama.
            </small>
          </label>
          <SlugField
            kind="artikel"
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
        </>
      }
      confirm={
        <>
          {cover ? (
            <div className="framed">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover.url} alt="" />
            </div>
          ) : null}
          <h3>{draft.title}</h3>
          <label className="field">
            <span>Ringkasan</span>
            <textarea
              rows={3}
              maxLength={300}
              value={excerpt ?? (draft.excerpt || auto)}
              onChange={(event) => setExcerpt(event.target.value)}
            />
            <small>Tampil di Google dan daftar artikel.</small>
          </label>
        </>
      }
    >
      <GrowText
        id="judul"
        className="big-title"
        maxLength={160}
        value={draft.title}
        placeholder="Judul artikel"
        aria-label="Judul artikel"
        autoFocus={!article}
        onChange={(event) =>
          update({ title: event.target.value.replace(/\n/g, " ") })
        }
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          editor?.commands.focus("start");
        }}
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
      <EditorContent editor={editor} />
    </EditorShell>
  );
}
