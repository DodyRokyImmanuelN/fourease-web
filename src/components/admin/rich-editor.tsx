"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import { useState } from "react";
import { paneHeight } from "./split-view-layout";
import { Toolbar, editorExtensions } from "./toolbar";

/**
 * Editor visual (Tiptap) untuk halaman legal. Isinya dikirim lewat input
 * tersembunyi sebagai JSON, lalu disaring lagi di server sebelum disimpan.
 * Tingginya tetap: yang di-scroll hanya tulisannya.
 */
export function RichEditor({
  name,
  initialContent,
  placeholder = "Mulai menulis...",
  onChange,
  onScroll,
}: {
  name: string;
  initialContent: unknown;
  placeholder?: string;
  /** Isi terbaru (belum disaring), untuk pratinjau. */
  onChange?: (content: unknown) => void;
  /** Dipanggil dengan kotak tulisan setiap kali di-scroll. */
  onScroll?: (box: HTMLElement) => void;
}) {
  const [json, setJson] = useState(() => JSON.stringify(initialContent));
  const editor = useEditor({
    immediatelyRender: false,
    extensions: editorExtensions(placeholder),
    content: initialContent as object,
    editorProps: {
      attributes: {
        class:
          "rich-editor flex-1 px-5 py-4 outline-none text-[16px] leading-[1.7]",
      },
    },
    onUpdate: ({ editor: current }) => {
      const content = current.getJSON();
      setJson(JSON.stringify(content));
      onChange?.(content);
    },
  });

  return (
    <div
      className={`rich-box border-line flex flex-col overflow-hidden rounded-xl border bg-white ${paneHeight}`}
    >
      <input type="hidden" name={name} value={json} />
      <Toolbar editor={editor} />
      <div
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
        onScroll={(event) => onScroll?.(event.currentTarget)}
      >
        <EditorContent editor={editor} className="flex flex-1 flex-col" />
      </div>
    </div>
  );
}
