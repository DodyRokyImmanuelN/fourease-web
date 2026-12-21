import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import type {
  BlockNode,
  Doc,
  InlineNode,
  ListItemNode,
  Mark,
} from "@/content/doc";

/**
 * Menampilkan isi tulisan dari editor sebagai elemen React biasa (tanpa HTML mentah).
 * Isi sudah disaring oleh sanitizeDoc, dan tautan dicek lagi di sini.
 */
type Variant = "article" | "legal";

const styles = {
  article: {
    wrapper: "text-ink text-[17px] leading-[1.75]",
    p: "mt-5",
    h2: "mt-12 text-[clamp(24px,2.4vw,30px)] leading-[1.25] font-bold tracking-[-0.02em]",
    h3: "mt-8 text-[20px] font-bold",
    ul: "mt-5 list-disc space-y-2 pl-6",
    ol: "mt-5 list-decimal space-y-2 pl-6",
    quote: "border-brand text-muted mt-6 border-l-4 pl-5 italic",
    link: "text-brand font-semibold underline underline-offset-2",
    hr: "border-line my-10",
  },
  legal: {
    wrapper: "text-muted leading-relaxed",
    p: "mt-4",
    h2: "text-ink mt-12 text-[clamp(22px,2.2vw,28px)] leading-[1.25] font-bold tracking-[-0.02em]",
    h3: "text-ink mt-6 font-semibold",
    ul: "mt-4 flex list-disc flex-col gap-2 pl-5",
    ol: "mt-4 flex list-decimal flex-col gap-2 pl-5",
    quote: "border-line mt-4 border-l-4 pl-4",
    link: "text-brand font-semibold hover:underline",
    hr: "border-line my-8",
  },
};

function withMark(mark: Mark, child: ReactNode, linkClass: string): ReactNode {
  switch (mark.type) {
    case "bold":
      return <strong className="text-ink font-semibold">{child}</strong>;
    case "italic":
      return <em>{child}</em>;
    case "underline":
      return <u>{child}</u>;
    case "strike":
      return <s>{child}</s>;
    case "code":
      return (
        <code className="bg-sage rounded px-1.5 py-0.5 text-[0.9em]">
          {child}
        </code>
      );
    case "link": {
      const href = mark.attrs.href;
      if (href.startsWith("/") && !href.startsWith("//")) {
        return (
          <Link href={href} className={linkClass}>
            {child}
          </Link>
        );
      }
      if (/^(https?:|mailto:|tel:|#)/.test(href)) {
        const external = href.startsWith("http");
        return (
          <a
            href={href}
            className={linkClass}
            {...(external
              ? { target: "_blank", rel: "noopener noreferrer nofollow" }
              : {})}
          >
            {child}
          </a>
        );
      }
      return child;
    }
  }
}

function inline(nodes: InlineNode[] | undefined, linkClass: string) {
  return (nodes ?? []).map((node, index) => {
    if (node.type === "hardBreak") return <br key={index} />;
    let child: ReactNode = node.text;
    for (const mark of node.marks ?? [])
      child = withMark(mark, child, linkClass);
    return <Fragment key={index}>{child}</Fragment>;
  });
}

function blocks(
  nodes: (BlockNode | ListItemNode)[],
  variant: Variant,
  nested = false,
): ReactNode[] {
  const s = styles[variant];
  return nodes.map((node, index) => {
    switch (node.type) {
      case "paragraph":
        return (
          <p key={index} className={nested ? undefined : s.p}>
            {inline(node.content, s.link)}
          </p>
        );
      case "heading":
        return node.attrs.level === 2 ? (
          <h2 key={index} className={s.h2}>
            {inline(node.content, s.link)}
          </h2>
        ) : (
          <h3 key={index} className={s.h3}>
            {inline(node.content, s.link)}
          </h3>
        );
      case "bulletList":
        return (
          <ul key={index} className={s.ul}>
            {blocks(node.content, variant, true)}
          </ul>
        );
      case "orderedList":
        return (
          <ol key={index} className={s.ol} start={node.attrs?.start}>
            {blocks(node.content, variant, true)}
          </ol>
        );
      case "listItem":
        return <li key={index}>{blocks(node.content, variant, true)}</li>;
      case "blockquote":
        return (
          <blockquote key={index} className={s.quote}>
            {blocks(node.content, variant)}
          </blockquote>
        );
      case "horizontalRule":
        return <hr key={index} className={s.hr} />;
      case "image": {
        const { src, alt, width, height } = node.attrs;
        return (
          <figure key={index} className="mt-8">
            {width && height ? (
              <Image
                src={src}
                alt={alt}
                width={width}
                height={height}
                sizes="(min-width: 800px) 760px, 100vw"
                className="border-line h-auto w-full rounded-xl border"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt={alt}
                loading="lazy"
                className="border-line h-auto w-full rounded-xl border"
              />
            )}
          </figure>
        );
      }
    }
  });
}

export function RichContent({
  doc,
  variant = "article",
  className,
}: {
  doc: Doc;
  variant?: Variant;
  className?: string;
}) {
  return (
    <div className={`${styles[variant].wrapper} ${className ?? ""}`}>
      {blocks(doc.content, variant)}
    </div>
  );
}
