import Link from "next/link";
import type { ReactNode } from "react";
import type { ContentKind } from "@/app/admin/(panel)/content-actions";
import type { AdminListItem } from "@/content/drafts";
import { Icon } from "./icons";

const date = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

/** Satu artikel atau proyek di daftar admin. */
export function ContentRow({
  kind,
  item,
  showKind = false,
  children,
}: {
  kind: ContentKind;
  item: AdminListItem;
  showKind?: boolean;
  children?: ReactNode;
}) {
  const info = item.changed
    ? "Perubahan belum diterbitkan"
    : item.live
      ? kind === "artikel" && item.publishedAt
        ? `Terbit ${date.format(item.publishedAt)}`
        : `Diubah ${date.format(item.updatedAt)}`
      : item.missing.length > 0
        ? `Belum ada ${item.missing.join(", ")}`
        : "Siap diterbitkan";
  return (
    <div className="row">
      <Link href={`/admin/${kind}/${item.id}`}>
        <Thumbnail url={item.cover} />
        <span>
          <b>{item.title.trim() || "Belum ada judul"}</b>
          <small>
            {showKind
              ? `${kind === "artikel" ? "Artikel" : "Portofolio"} · `
              : null}
            {info}
          </small>
        </span>
      </Link>
      {children}
      <Status live={item.live} changed={item.changed} />
    </div>
  );
}

export function Status({ live, changed }: { live: boolean; changed: boolean }) {
  return (
    <span className={`status ${changed ? "changed" : live ? "live" : "draft"}`}>
      {changed ? "Ada perubahan" : live ? "Terbit" : "Draf"}
    </span>
  );
}

export function Thumbnail({ url }: { url: string | null }) {
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="thumb" src={url} alt="" loading="lazy" />
  ) : (
    <span className="thumb empty-thumb">
      <Icon name="image" />
    </span>
  );
}
