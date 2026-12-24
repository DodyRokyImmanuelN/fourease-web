/**
 * Format isi tulisan (artikel dan halaman legal): JSON dari editor Tiptap.
 * Semua isi dari editor disaring lewat sanitizeDoc sebelum disimpan, sehingga
 * hanya elemen dan atribut yang diizinkan yang masuk database. Isi ditampilkan
 * oleh RichContent tanpa HTML mentah, jadi tidak ada celah untuk menyisipkan skrip.
 */

export type Mark =
  | { type: "bold" | "italic" | "underline" | "strike" | "code" }
  | { type: "link"; attrs: { href: string } };

export type TextNode = { type: "text"; text: string; marks?: Mark[] };
export type InlineNode = TextNode | { type: "hardBreak" };

export type BlockNode =
  | { type: "paragraph"; content?: InlineNode[] }
  | { type: "heading"; attrs: { level: 2 | 3 }; content?: InlineNode[] }
  | { type: "bulletList"; content: ListItemNode[] }
  | { type: "orderedList"; attrs?: { start?: number }; content: ListItemNode[] }
  | { type: "blockquote"; content: BlockNode[] }
  | { type: "horizontalRule" }
  | {
      type: "image";
      attrs: { src: string; alt: string; width?: number; height?: number };
    };

export type ListItemNode = { type: "listItem"; content: BlockNode[] };
export type Doc = { type: "doc"; content: BlockNode[] };

export const EMPTY_DOC: Doc = { type: "doc", content: [] };

const MEDIA_SRC =
  /^\/media\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/;
const MAX_TEXT = 100_000;
const MAX_DEPTH = 12;

/** Tautan yang boleh dipakai. Selain ini (misalnya javascript:) dibuang. */
export function safeHref(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const href = raw.trim();
  if (href.length === 0 || href.length > 2000) return null;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  if (href.startsWith("#")) return href;
  try {
    const url = new URL(href);
    if (["http:", "https:", "mailto:", "tel:"].includes(url.protocol))
      return url.toString();
  } catch {
    return null;
  }
  return null;
}

type Unknown = Record<string, unknown>;
const isObject = (value: unknown): value is Unknown =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const children = (node: Unknown): unknown[] =>
  Array.isArray(node.content) ? node.content : [];

function sanitizeMarks(raw: unknown): Mark[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const marks: Mark[] = [];
  for (const mark of raw) {
    if (!isObject(mark)) continue;
    if (
      mark.type === "bold" ||
      mark.type === "italic" ||
      mark.type === "underline" ||
      mark.type === "strike" ||
      mark.type === "code"
    ) {
      marks.push({ type: mark.type });
    } else if (mark.type === "link" && isObject(mark.attrs)) {
      const href = safeHref(mark.attrs.href);
      if (href) marks.push({ type: "link", attrs: { href } });
    }
  }
  return marks.length > 0 ? marks : undefined;
}

function sanitizeInline(raw: unknown[]): InlineNode[] {
  const out: InlineNode[] = [];
  for (const node of raw) {
    if (!isObject(node)) continue;
    if (node.type === "text" && typeof node.text === "string" && node.text) {
      const marks = sanitizeMarks(node.marks);
      out.push(
        marks
          ? { type: "text", text: node.text, marks }
          : { type: "text", text: node.text },
      );
    } else if (node.type === "hardBreak") {
      out.push({ type: "hardBreak" });
    }
  }
  return out;
}

function sanitizeListItems(raw: unknown[], depth: number): ListItemNode[] {
  const items: ListItemNode[] = [];
  for (const node of raw) {
    if (!isObject(node) || node.type !== "listItem") continue;
    const content = sanitizeBlocks(children(node), depth + 1);
    items.push({
      type: "listItem",
      content: content.length > 0 ? content : [{ type: "paragraph" }],
    });
  }
  return items;
}

function sanitizeBlocks(raw: unknown[], depth: number): BlockNode[] {
  if (depth > MAX_DEPTH) return [];
  const out: BlockNode[] = [];
  for (const node of raw) {
    if (!isObject(node)) continue;
    switch (node.type) {
      case "paragraph": {
        const content = sanitizeInline(children(node));
        out.push(
          content.length > 0
            ? { type: "paragraph", content }
            : { type: "paragraph" },
        );
        break;
      }
      case "heading": {
        const level = isObject(node.attrs) && node.attrs.level === 3 ? 3 : 2;
        const content = sanitizeInline(children(node));
        if (content.length > 0)
          out.push({ type: "heading", attrs: { level }, content });
        break;
      }
      case "bulletList":
      case "orderedList": {
        const items = sanitizeListItems(children(node), depth);
        if (items.length === 0) break;
        if (node.type === "orderedList") {
          const start =
            isObject(node.attrs) &&
            typeof node.attrs.start === "number" &&
            Number.isInteger(node.attrs.start) &&
            node.attrs.start > 1 &&
            node.attrs.start < 10_000
              ? node.attrs.start
              : undefined;
          out.push(
            start
              ? { type: "orderedList", attrs: { start }, content: items }
              : { type: "orderedList", content: items },
          );
        } else {
          out.push({ type: "bulletList", content: items });
        }
        break;
      }
      case "blockquote": {
        const content = sanitizeBlocks(children(node), depth + 1);
        if (content.length > 0) out.push({ type: "blockquote", content });
        break;
      }
      case "horizontalRule":
        out.push({ type: "horizontalRule" });
        break;
      case "image": {
        if (!isObject(node.attrs)) break;
        const src = node.attrs.src;
        if (typeof src !== "string" || !MEDIA_SRC.test(src)) break;
        const alt =
          typeof node.attrs.alt === "string"
            ? node.attrs.alt.slice(0, 300)
            : "";
        const width = Number(node.attrs.width);
        const height = Number(node.attrs.height);
        const sized =
          Number.isInteger(width) &&
          Number.isInteger(height) &&
          width > 0 &&
          height > 0 &&
          width <= 10_000 &&
          height <= 10_000;
        out.push({
          type: "image",
          attrs: sized ? { src, alt, width, height } : { src, alt },
        });
        break;
      }
      default:
        break;
    }
  }
  return out;
}

/** Saring isi dari editor. Selalu menghasilkan dokumen yang valid. */
export function sanitizeDoc(raw: unknown): Doc {
  if (!isObject(raw) || raw.type !== "doc") return { type: "doc", content: [] };
  const doc: Doc = { type: "doc", content: sanitizeBlocks(children(raw), 0) };
  if (plainText(doc).length > MAX_TEXT) {
    throw new Error("Tulisan terlalu panjang (maksimal 100.000 karakter).");
  }
  return doc;
}

/**
 * Isi dari editor sebagai objek biasa. Editor menyimpan atribut (alamat tautan,
 * gambar, tingkat subjudul) di objek tanpa prototype, dan React membuang objek
 * seperti itu saat mengirimnya ke server.
 */
export function toPlainDoc(json: unknown): Doc {
  return JSON.parse(JSON.stringify(json)) as Doc;
}

/** Parse JSON dari formulir, lalu saring. JSON rusak menjadi dokumen kosong. */
export function parseDoc(json: string): Doc {
  try {
    return sanitizeDoc(JSON.parse(json));
  } catch (error) {
    if (error instanceof SyntaxError) return { type: "doc", content: [] };
    throw error;
  }
}

function inlineText(nodes: InlineNode[] | undefined): string {
  return (nodes ?? [])
    .map((node) => (node.type === "text" ? node.text : "\n"))
    .join("");
}

function blockText(node: BlockNode | ListItemNode): string {
  switch (node.type) {
    case "paragraph":
    case "heading":
      return inlineText(node.content);
    case "bulletList":
    case "orderedList":
    case "blockquote":
    case "listItem":
      return (node.content as (BlockNode | ListItemNode)[])
        .map(blockText)
        .join("\n");
    case "image":
      return "";
    case "horizontalRule":
      return "";
  }
}

export function plainText(doc: Doc): string {
  return doc.content.map(blockText).filter(Boolean).join("\n\n");
}

export function isEmptyDoc(doc: Doc): boolean {
  return (
    plainText(doc).trim().length === 0 &&
    !doc.content.some((node) => node.type === "image")
  );
}

/** Buang paragraf kosong di akhir, yang selalu ditambahkan editor. */
export function trimDoc(doc: Doc): Doc {
  const content = [...doc.content];
  for (;;) {
    const last = content.at(-1);
    if (last?.type !== "paragraph" || last.content) break;
    content.pop();
  }
  return { type: "doc", content };
}

/** Ringkasan otomatis: kalimat awal tulisan, dipotong di batas kata. */
export function excerptFrom(doc: Doc, max = 160): string {
  const text = doc.content
    .filter((node) => node.type === "paragraph")
    .map(blockText)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max / 2)).replace(/[\s,.;:]+$/, "")}…`;
}

/** Perkiraan waktu baca, 200 kata per menit, minimal 1 menit. */
export function readingMinutes(doc: Doc): number {
  const words = plainText(doc).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/** Nama file gambar yang dipakai di dalam tulisan. */
export function mediaFilesIn(doc: Doc): string[] {
  const files = new Set<string>();
  const walk = (nodes: (BlockNode | ListItemNode)[]) => {
    for (const node of nodes) {
      if (node.type === "image") files.add(node.attrs.src.split("/").pop()!);
      else if ("content" in node && Array.isArray(node.content))
        walk(node.content as (BlockNode | ListItemNode)[]);
    }
  };
  walk(doc.content);
  return [...files];
}
