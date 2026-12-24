"use client";

import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import { useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";
import { safeHref } from "@/content/doc";
import { Dialog } from "./dialog";
import { Icon } from "./icons";
import { MediaDialog } from "./media-picker";

export const editorExtensions = (placeholder: string) => [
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
];

/** Tombol format tulisan. */
export function Toolbar({ editor }: { editor: Editor | null }) {
  const [open, setOpen] = useState<"link" | "image" | null>(null);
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
            undo: current.can().undo(),
            redo: current.can().redo(),
          }
        : null,
  });
  const run = () => editor!.chain().focus();
  const tool = (
    label: string,
    face: React.ReactNode,
    onClick: () => void,
    active?: boolean,
    disabled = false,
  ) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={!editor || disabled}
      // Pilihan teks di tulisan tidak boleh hilang saat tombol ditekan.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {face}
    </button>
  );
  return (
    <div className="tools" role="toolbar" aria-label="Format tulisan">
      <div>
        {tool(
          "Subjudul",
          "Subjudul",
          () => run().toggleHeading({ level: 2 }).run(),
          state?.h2,
        )}
        {tool(
          "Subjudul kecil",
          "Kecil",
          () => run().toggleHeading({ level: 3 }).run(),
          state?.h3,
        )}
        <hr />
        {tool("Tebal", <b>B</b>, () => run().toggleBold().run(), state?.bold)}
        {tool(
          "Miring",
          <em>I</em>,
          () => run().toggleItalic().run(),
          state?.italic,
        )}
        {tool(
          "Tautan",
          <Icon name="link" />,
          () => setOpen("link"),
          state?.link,
        )}
        <hr />
        {tool(
          "Daftar",
          <Icon name="bullet" />,
          () => run().toggleBulletList().run(),
          state?.bullet,
        )}
        {tool(
          "Daftar bernomor",
          <Icon name="ordered" />,
          () => run().toggleOrderedList().run(),
          state?.ordered,
        )}
        {tool(
          "Kutipan",
          "Kutipan",
          () => run().toggleBlockquote().run(),
          state?.quote,
        )}
        {tool("Sisipkan gambar", <Icon name="image" />, () => setOpen("image"))}
        <hr />
        {tool(
          "Urungkan",
          <Icon name="undo" />,
          () => run().undo().run(),
          undefined,
          !state?.undo,
        )}
        {tool(
          "Ulangi",
          <Icon name="redo" />,
          () => run().redo().run(),
          undefined,
          !state?.redo,
        )}
      </div>
      {open === "image" ? (
        <MediaDialog
          onClose={() => setOpen(null)}
          onSelect={(item) => {
            setOpen(null);
            run()
              .setImage({
                src: item.url,
                alt: item.alt,
                width: item.width,
                height: item.height,
              })
              .run();
          }}
        />
      ) : null}
      {open === "link" && editor ? (
        <LinkDialog editor={editor} onClose={() => setOpen(null)} />
      ) : null}
    </div>
  );
}

function LinkDialog({
  editor,
  onClose,
}: {
  editor: Editor;
  onClose: () => void;
}) {
  const previous = (editor.getAttributes("link").href as string) ?? "";
  const [url, setUrl] = useState(previous);
  const [error, setError] = useState("");
  const empty = editor.state.selection.empty && !previous;

  function apply() {
    const raw = url.trim();
    const href = safeHref(
      /^[\w-]+(\.[\w-]+)+(\/|$)/.test(raw) ? `https://${raw}` : raw,
    );
    if (!href) {
      setError("Alamatnya belum benar. Contoh: https://fourease.my.id");
      return;
    }
    onClose();
    const chain = editor.chain().focus().extendMarkRange("link");
    if (empty)
      chain
        .insertContent({
          type: "text",
          text: raw,
          marks: [{ type: "link", attrs: { href } }],
        })
        .run();
    else chain.setLink({ href }).run();
  }

  return (
    <Dialog title="Tautan" onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          apply();
        }}
      >
        <label className="field">
          <span>Alamat tujuan</span>
          <input
            value={url}
            autoFocus
            inputMode="url"
            placeholder="https://"
            onChange={(event) => setUrl(event.target.value)}
          />
        </label>
        {error ? (
          <p role="alert" className="error">
            {error}
          </p>
        ) : null}
        <div className="actions">
          {previous ? (
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                onClose();
                editor
                  .chain()
                  .focus()
                  .extendMarkRange("link")
                  .unsetLink()
                  .run();
              }}
            >
              Hapus tautan
            </button>
          ) : null}
          <button className="button">Pasang tautan</button>
        </div>
      </form>
    </Dialog>
  );
}
