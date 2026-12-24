"use client";

import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";
import { MediaPicker } from "./media-picker";
import { paneHeight } from "./split-view-layout";

/**
 * Editor visual (Tiptap). Isinya dikirim lewat input tersembunyi sebagai JSON,
 * lalu disaring lagi di server sebelum disimpan. Tingginya tetap: yang di-scroll
 * hanya tulisannya, jadi tombol format selalu terlihat.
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
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: false,
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
          protocols: ["http", "https", "mailto", "tel"],
        },
      }),
      Image,
      Placeholder.configure({ placeholder }),
    ],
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

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current
        ? {
            h2: current.isActive("heading", { level: 2 }),
            h3: current.isActive("heading", { level: 3 }),
            bold: current.isActive("bold"),
            italic: current.isActive("italic"),
            link: current.isActive("link"),
            bullet: current.isActive("bulletList"),
            ordered: current.isActive("orderedList"),
            quote: current.isActive("blockquote"),
            canUndo: current.can().undo(),
            canRedo: current.can().redo(),
          }
        : null,
  });

  function setLink() {
    if (!editor) return;
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt(
      "Alamat tautan (kosongkan untuk menghapus tautan):",
      previous ?? "https://",
    );
    if (url === null) return;
    if (url.trim() === "" || url.trim() === "https://") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  }

  const button = (active: boolean | undefined) =>
    `rounded-md px-2.5 py-1.5 text-[14px] font-semibold transition-colors disabled:opacity-40 ${active ? "bg-brand text-white" : "hover:bg-sage"}`;

  return (
    <div
      className={`border-line flex flex-col overflow-hidden rounded-xl border bg-white ${paneHeight}`}
    >
      <input type="hidden" name={name} value={json} />
      <div
        role="toolbar"
        aria-label="Format tulisan"
        className="border-line bg-sand flex shrink-0 flex-wrap items-center gap-1 border-b px-2 py-2"
      >
        <button
          type="button"
          className={button(state?.h2)}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          Subjudul
        </button>
        <button
          type="button"
          className={button(state?.h3)}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 3 }).run()
          }
        >
          Sub-subjudul
        </button>
        <span className="bg-line mx-1 h-6 w-px" />
        <button
          type="button"
          aria-label="Tebal"
          className={button(state?.bold)}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          aria-label="Miring"
          className={button(state?.italic)}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <em>I</em>
        </button>
        <button type="button" className={button(state?.link)} onClick={setLink}>
          Tautan
        </button>
        <span className="bg-line mx-1 h-6 w-px" />
        <button
          type="button"
          className={button(state?.bullet)}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          • Daftar
        </button>
        <button
          type="button"
          className={button(state?.ordered)}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          1. Daftar
        </button>
        <button
          type="button"
          className={button(state?.quote)}
          onClick={() => editor?.chain().focus().toggleBlockquote().run()}
        >
          Kutipan
        </button>
        <span className="bg-line mx-1 h-6 w-px" />
        <MediaPicker
          label="Sisipkan gambar"
          onSelect={(item) =>
            editor
              ?.chain()
              .focus()
              .setImage({
                src: item.url,
                alt: item.alt,
                width: item.width,
                height: item.height,
              })
              .run()
          }
        />
        <span className="ml-auto flex gap-1">
          <button
            type="button"
            aria-label="Urungkan"
            disabled={!state?.canUndo}
            className={button(false)}
            onClick={() => editor?.chain().focus().undo().run()}
          >
            ↶
          </button>
          <button
            type="button"
            aria-label="Ulangi"
            disabled={!state?.canRedo}
            className={button(false)}
            onClick={() => editor?.chain().focus().redo().run()}
          >
            ↷
          </button>
        </span>
      </div>
      <div
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
        onScroll={(event) => onScroll?.(event.currentTarget)}
      >
        <EditorContent editor={editor} className="flex flex-1 flex-col" />
      </div>
    </div>
  );
}
