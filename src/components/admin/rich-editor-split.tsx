"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import { RichContent } from "@/components/rich-content";
import { readingMinutes, sanitizeDoc, type Doc } from "@/content/doc";
import { RichEditor } from "./rich-editor";
import { PreviewPane, SplitView } from "./split-view";

/** Isi yang sama dengan yang akan tersimpan. null kalau tulisan terlalu panjang. */
function toDoc(content: unknown): Doc | null {
  try {
    return sanitizeDoc(content);
  } catch {
    return null;
  }
}

/** Gulung pratinjau ke bagian yang sama dengan yang terlihat di editor. */
function follow(editor: HTMLElement, preview: HTMLElement | null) {
  if (!preview) return;
  if (editor.scrollTop + editor.clientHeight >= editor.scrollHeight - 2) {
    preview.scrollTop = preview.scrollHeight;
    return;
  }
  const top = editor.getBoundingClientRect().top;
  const blocks = [
    ...(editor.querySelector(".rich-editor")?.children ?? []),
  ].map((block) => block.getBoundingClientRect());
  const index = blocks.findIndex((box) => box.bottom > top);
  const block = preview.lastElementChild?.children[index];
  if (index < 0 || !block) return;
  if (index === 0 && blocks[0].top >= top) {
    preview.scrollTop = 0;
    return;
  }
  const passed = Math.max(0, (top - blocks[index].top) / blocks[index].height);
  const box = block.getBoundingClientRect();
  preview.scrollTop +=
    box.top - preview.getBoundingClientRect().top + passed * box.height - 12;
}

/**
 * Editor visual dengan pratinjau langsung, memakai tampilan isi yang sama
 * dengan halaman publik.
 */
export function RichEditorSplit({
  title,
  cover = null,
  variant = "article",
  initialContent,
  placeholder,
}: {
  title: string;
  cover?: { url: string; alt: string } | null;
  variant?: "article" | "legal";
  initialContent: unknown;
  placeholder?: string;
}) {
  const [content, setContent] = useState(initialContent);
  const latest = useDeferredValue(content);
  const doc = useMemo(() => toDoc(latest), [latest]);
  const preview = useRef<HTMLDivElement>(null);

  return (
    <SplitView
      label="Isi tulisan"
      edit={
        <RichEditor
          name="content"
          initialContent={initialContent}
          placeholder={placeholder}
          onChange={setContent}
          onScroll={(box) => follow(box, preview.current)}
        />
      }
      preview={
        <PreviewPane
          ref={preview}
          note={
            doc && variant === "article"
              ? `${readingMinutes(doc)} menit baca`
              : undefined
          }
        >
          <p className="text-[30px] leading-[1.15] font-bold tracking-[-0.03em]">
            {title || "Judul artikel"}
          </p>
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover.url}
              alt={cover.alt}
              className="border-line mt-6 h-auto w-full rounded-2xl border"
            />
          ) : null}
          {doc ? (
            <RichContent doc={doc} variant={variant} className="mt-6" />
          ) : (
            <p className="text-muted mt-6">
              Tulisan terlalu panjang untuk ditampilkan.
            </p>
          )}
        </PreviewPane>
      }
    />
  );
}
