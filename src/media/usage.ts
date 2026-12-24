import { sql } from "kysely";
import type { Db } from "@/db/create-db";

/**
 * Di mana saja sebuah gambar dipakai. Gambar yang masih dipakai tidak boleh dihapus,
 * supaya halaman publik tidak tiba-tiba menampilkan gambar rusak.
 */
export async function mediaUsage(db: Db, mediaId: string): Promise<string[]> {
  const media = await db
    .selectFrom("media")
    .select("file_name")
    .where("id", "=", mediaId)
    .executeTakeFirst();
  if (!media) return [];
  const pattern = `%/media/${media.file_name}%`;
  const used: string[] = [];

  const covers = await db
    .selectFrom("projects")
    .select("title")
    .where("cover_media_id", "=", mediaId)
    .execute();
  used.push(...covers.map((p) => `Sampul portofolio "${p.title}"`));

  const gallery = await db
    .selectFrom("project_images as pi")
    .innerJoin("projects as p", "p.id", "pi.project_id")
    .select("p.title")
    .where("pi.media_id", "=", mediaId)
    .execute();
  used.push(...gallery.map((p) => `Galeri portofolio "${p.title}"`));

  const articles = await db
    .selectFrom("articles")
    .select("title")
    .where((eb) =>
      eb.or([
        eb("cover_media_id", "=", mediaId),
        eb(sql`content::text`, "like", pattern),
      ]),
    )
    .execute();
  used.push(...articles.map((a) => `Artikel "${a.title}"`));

  // Hanya versi terbaru tiap halaman yang tampil di website.
  const pages = await db
    .selectFrom("page_versions as v")
    .innerJoin("pages as p", "p.slug", "v.page_slug")
    .select("p.title")
    .where(
      "v.id",
      "in",
      db
        .selectFrom("page_versions")
        .select(
          sql<string>`(array_agg(id ORDER BY created_at DESC, id DESC))[1]`.as(
            "id",
          ),
        )
        .groupBy("page_slug"),
    )
    .where(sql`v.content::text`, "like", pattern)
    .execute();
  used.push(...pages.map((p) => `Halaman "${p.title}"`));

  // Suntingan yang belum diterbitkan juga memakai gambar.
  for (const [table, label] of [
    ["articles", "Suntingan artikel"],
    ["projects", "Suntingan portofolio"],
  ] as const) {
    const drafts = await db
      .selectFrom(table as "articles")
      .select(sql<string>`coalesce(draft->>'title', title)`.as("title"))
      .where((eb) =>
        eb.or([
          eb(sql`draft::text`, "like", pattern),
          eb(sql`draft::text`, "like", `%${mediaId}%`),
        ]),
      )
      .execute();
    used.push(
      ...drafts.map((row) => `${label} "${row.title || "tanpa judul"}"`),
    );
  }

  return used;
}
