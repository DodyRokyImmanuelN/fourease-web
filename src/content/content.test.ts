// @vitest-environment node
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { sql } from "kysely";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createAdminUser, login } from "@/auth/service";
import {
  createUserByAdmin,
  listAuditLog,
  resetUserPassword,
  setUserDisabled,
  updateUserRole,
} from "@/auth/users";
import type { Db } from "@/db/create-db";
import { up as hapusLokasi } from "@/db/migrations/0006_syarat_tanpa_lokasi";
import { startTestDatabase } from "@/db/test-database";
import { deleteMedia, saveMedia, type MediaItem } from "@/media/service";
import {
  deleteArticle,
  getPublishedArticle,
  listPublishedArticles,
  saveArticle,
} from "./articles";
import { ContentInputError, slugify } from "./common";
import {
  mediaFilesIn,
  plainText,
  readingMinutes,
  safeHref,
  sanitizeDoc,
  type Doc,
} from "./doc";
import {
  deleteFaq,
  listFaqs,
  listPublishedFaqs,
  moveFaq,
  saveFaq,
} from "./faqs";
import { currentVersion, listVersions, saveVersion } from "./pages";
import {
  listPublishedProjects,
  saveProject,
  type ProjectInput,
} from "./projects";

describe("slug dan isi tulisan", () => {
  it("slug dari judul", () => {
    expect(slugify("Sistem Kasir Apotek!")).toBe("sistem-kasir-apotek");
    expect(slugify("  Kopi & Roti — Pekanbaru  ")).toBe(
      "kopi-dan-roti-pekanbaru",
    );
    expect(slugify("Café Déjà Vu")).toBe("cafe-deja-vu");
  });

  it("tautan berbahaya dibuang, tautan biasa tetap", () => {
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref(" JavaScript:alert(1)")).toBeNull();
    expect(safeHref("data:text/html,<script>")).toBeNull();
    expect(safeHref("//jahat.example")).toBeNull();
    expect(safeHref("/syarat-ketentuan")).toBe("/syarat-ketentuan");
    expect(safeHref("https://fourease.my.id/a")).toBe(
      "https://fourease.my.id/a",
    );
    expect(safeHref("mailto:foureaseid@gmail.com")).toBe(
      "mailto:foureaseid@gmail.com",
    );
  });

  it("penyaring hanya menyimpan elemen yang diizinkan", () => {
    const dirty = {
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 1 },
          content: [{ type: "text", text: "Judul" }],
        },
        {
          type: "paragraph",
          attrs: { onclick: "x" },
          content: [
            {
              type: "text",
              text: "klik",
              marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }],
            },
            {
              type: "text",
              text: " aman",
              marks: [{ type: "bold" }, { type: "evil" }],
            },
          ],
        },
        {
          type: "image",
          attrs: { src: "https://jahat.example/x.png", alt: "x" },
        },
        {
          type: "image",
          attrs: {
            src: "/media/58840d2c-96ed-4e81-92f2-c068197093bf.webp",
            alt: "ok",
            width: 800,
            height: 600,
          },
        },
        { type: "iframe", attrs: { src: "https://jahat.example" } },
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                {
                  type: "paragraph",
                  content: [{ type: "text", text: "satu" }],
                },
              ],
            },
          ],
        },
      ],
    };
    expect(sanitizeDoc(dirty)).toEqual({
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 2 },
          content: [{ type: "text", text: "Judul" }],
        },
        {
          type: "paragraph",
          content: [
            { type: "text", text: "klik" },
            { type: "text", text: " aman", marks: [{ type: "bold" }] },
          ],
        },
        {
          type: "image",
          attrs: {
            src: "/media/58840d2c-96ed-4e81-92f2-c068197093bf.webp",
            alt: "ok",
            width: 800,
            height: 600,
          },
        },
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                {
                  type: "paragraph",
                  content: [{ type: "text", text: "satu" }],
                },
              ],
            },
          ],
        },
      ],
    });
    expect(sanitizeDoc("bukan dokumen")).toEqual({ type: "doc", content: [] });
  });

  it("teks, waktu baca, dan gambar di dalam tulisan", () => {
    const doc: Doc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "kata ".repeat(450) }],
        },
        {
          type: "image",
          attrs: {
            src: "/media/58840d2c-96ed-4e81-92f2-c068197093bf.webp",
            alt: "",
          },
        },
      ],
    };
    expect(readingMinutes(doc)).toBe(3);
    expect(plainText(doc).startsWith("kata kata")).toBe(true);
    expect(mediaFilesIn(doc)).toEqual([
      "58840d2c-96ed-4e81-92f2-c068197093bf.webp",
    ]);
  });
});

describe("konten di database", () => {
  let db: Db;
  let stop: () => Promise<void>;
  let dir: string;
  let adminId: string;
  let cover: MediaItem;
  let photo: MediaItem;

  beforeAll(async () => {
    ({ db, stop } = await startTestDatabase());
    dir = await mkdtemp(path.join(tmpdir(), "fourease-content-"));
    adminId = await createAdminUser(db, {
      email: "kuro@fourease.id",
      name: "Kuro",
      role: "admin",
      password: "kuda-terbang-di-pekanbaru",
    });
    const png = await sharp({
      create: { width: 1600, height: 1000, channels: 3, background: "#0e7a4e" },
    })
      .png()
      .toBuffer();
    cover = await saveMedia(db, dir, {
      data: png,
      originalName: "sampul.png",
      alt: "Sampul",
      userId: adminId,
    });
    photo = await saveMedia(db, dir, {
      data: png,
      originalName: "foto.png",
      alt: "Foto",
      userId: adminId,
    });
  }, 120_000);
  afterAll(async () => {
    await stop?.();
    await rm(dir, { recursive: true, force: true });
  });

  const baseProject: ProjectInput = {
    title: "Sistem Kasir Apotek",
    slug: "sistem-kasir-apotek",
    summary: "Kasir dan stok apotek.",
    category: "aplikasi",
    industry: "Apotek",
    projectType: "Aplikasi desktop",
    year: "2026",
    isConcept: false,
    challenge: "Stok sering selisih.",
    solution: "Stok per batch.",
    features: "- Kasir\n- Stok per batch\n\n",
    coverMediaId: "",
    galleryIds: [],
    featured: true,
    sortOrder: "1",
    status: "draft",
  };

  it("portofolio: draf tidak tampil, terbit wajib sampul, galeri urut", async () => {
    const id = await saveProject(db, { data: baseProject, userId: adminId });
    expect(await listPublishedProjects(db)).toEqual([]);
    await expect(
      saveProject(db, {
        id,
        data: { ...baseProject, status: "published" },
        userId: adminId,
      }),
    ).rejects.toThrow(/sampul/);
    await saveProject(db, {
      id,
      data: {
        ...baseProject,
        status: "published",
        coverMediaId: cover.id,
        galleryIds: [photo.id, cover.id],
      },
      userId: adminId,
    });
    const [project] = await listPublishedProjects(db);
    expect(project).toMatchObject({
      slug: "sistem-kasir-apotek",
      features: ["Kasir", "Stok per batch"],
      year: 2026,
      cover: { url: cover.url, alt: "Sampul", width: 1600, height: 1000 },
    });
    expect(project?.gallery.map((g) => g.url)).toEqual([photo.url, cover.url]);

    await expect(
      saveProject(db, {
        data: { ...baseProject, title: "Lain" },
        userId: adminId,
      }),
    ).rejects.toThrow(/sudah dipakai/);
  });

  it("gambar yang dipakai tidak bisa dihapus", async () => {
    const result = await deleteMedia(db, dir, {
      id: cover.id,
      userId: adminId,
    });
    expect(result.kind).toBe("in_use");
    if (result.kind === "in_use") {
      expect(result.usedBy).toEqual(
        expect.arrayContaining([
          'Sampul portofolio "Sistem Kasir Apotek"',
          'Galeri portofolio "Sistem Kasir Apotek"',
        ]),
      );
    }
  });

  it("artikel: terbit wajib isi dan ringkasan, gambar dalam tulisan terlacak", async () => {
    const content: Doc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "Halo pembaca." }],
        },
        {
          type: "image",
          attrs: { src: photo.url, alt: "Foto", width: 1600, height: 1000 },
        },
      ],
    };
    const data = {
      title: "Tips Stok",
      slug: "tips-stok",
      excerpt: "",
      content,
      coverMediaId: "",
      status: "published",
    };
    await expect(saveArticle(db, { data, userId: adminId })).rejects.toThrow(
      /ringkasan/,
    );
    const id = await saveArticle(db, {
      data: { ...data, excerpt: "Cara rapikan stok." },
      userId: adminId,
    });

    const list = await listPublishedArticles(db);
    expect(list.map((a) => a.slug)).toEqual(["tips-stok"]);
    const article = await getPublishedArticle(db, "tips-stok");
    expect(article?.authorName).toBe("Kuro");
    expect(article?.readingMinutes).toBe(1);

    const usage = await deleteMedia(db, dir, { id: photo.id, userId: adminId });
    expect(usage.kind === "in_use" && usage.usedBy).toEqual(
      expect.arrayContaining(['Artikel "Tips Stok"']),
    );

    await saveArticle(db, {
      id,
      data: { ...data, excerpt: "x", status: "draft" },
      userId: adminId,
    });
    expect(await getPublishedArticle(db, "tips-stok")).toBeNull();
    expect(await deleteArticle(db, { id, userId: adminId })).toBe(true);
  });

  it("halaman legal: versi awal ada, versi baru ditambah, riwayat tidak bisa diubah", async () => {
    const first = await currentVersion(db, "kebijakan-privasi");
    expect(first?.note).toBe("Diringkas dan ditambah penggunaan Meta Pixel");
    expect(
      first?.content.content.filter(
        (n) => n.type === "heading" && n.attrs.level === 2,
      ),
    ).toHaveLength(8);

    await expect(
      saveVersion(db, {
        slug: "kebijakan-privasi",
        content: first!.content,
        note: "",
        userId: adminId,
      }),
    ).rejects.toBeInstanceOf(ContentInputError);
    const content: Doc = {
      ...first!.content,
      content: [
        ...first!.content.content,
        { type: "paragraph", content: [{ type: "text", text: "Tambahan." }] },
      ],
    };
    await saveVersion(db, {
      slug: "kebijakan-privasi",
      content,
      note: "Tambah paragraf",
      userId: adminId,
    });

    const now = await currentVersion(db, "kebijakan-privasi");
    expect(now?.note).toBe("Tambah paragraf");
    expect(now?.authorName).toBe("Kuro");
    expect(await listVersions(db, "kebijakan-privasi")).toHaveLength(3);

    await expect(
      sql`delete from web.page_versions`.execute(db),
    ).rejects.toThrow(/permission denied/);
    await expect(
      sql`update web.page_versions set note = 'x'`.execute(db),
    ).rejects.toThrow(/permission denied/);
  });

  it("migrasi 0006 menghapus lokasi dari versi terakhir Syarat & Ketentuan", async () => {
    const paragraph = (text: string): Doc => ({
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text }] }],
    });
    await saveVersion(db, {
      slug: "syarat-ketentuan",
      content: paragraph(
        "Penyedia jasa yang berkedudukan di Pekanbaru, Riau, selaku pengelola. Suntingan admin. Melalui Pengadilan Negeri Pekanbaru, kecuali diatur lain.",
      ),
      note: "Versi lama",
      userId: adminId,
    });
    await hapusLokasi(db);
    const now = await currentVersion(db, "syarat-ketentuan");
    expect(plainText(now!.content)).toContain(
      "Penyedia jasa selaku pengelola. Suntingan admin. Melalui pengadilan negeri yang berwenang, kecuali diatur lain.",
    );

    const count = (await listVersions(db, "syarat-ketentuan")).length;
    await hapusLokasi(db);
    expect(await listVersions(db, "syarat-ketentuan")).toHaveLength(count);
  });

  it("FAQ: 6 bawaan, tambah, sembunyikan, pindah urutan, hapus", async () => {
    expect(await listPublishedFaqs(db)).toHaveLength(6);
    const id = await saveFaq(db, {
      question: "Bisa cicil?",
      answer: "Bisa, dibahas di proposal.",
      published: true,
      userId: adminId,
    });
    let all = await listFaqs(db);
    expect(all.at(-1)?.id).toBe(id);
    await moveFaq(db, { id, direction: -1, userId: adminId });
    all = await listFaqs(db);
    expect(all.at(-2)?.id).toBe(id);
    await saveFaq(db, {
      id,
      question: "Bisa cicil?",
      answer: "Bisa.",
      published: false,
      userId: adminId,
    });
    expect(await listPublishedFaqs(db)).toHaveLength(6);
    expect(await deleteFaq(db, { id, userId: adminId })).toBe(true);
    expect(await listFaqs(db)).toHaveLength(6);
  });

  it("kelola pengguna: password sementara, peran, nonaktif, dan pengaman admin terakhir", async () => {
    const actor = { userId: adminId };
    const { id, password } = await createUserByAdmin(db, {
      email: "rekan@fourease.id",
      name: "Rekan",
      role: "editor",
      actor,
    });
    expect(password).toMatch(/^[a-z2-9]{4}(-[a-z2-9]{4}){3}$/);
    expect(
      (
        await login(db, {
          email: "rekan@fourease.id",
          password,
          ip: null,
          userAgent: null,
        })
      ).kind,
    ).toBe("challenge");
    const flag = await db
      .selectFrom("admin_users")
      .select("must_change_password")
      .where("id", "=", id)
      .executeTakeFirstOrThrow();
    expect(flag.must_change_password).toBe(true);

    await expect(
      updateUserRole(db, { id: adminId, role: "editor", actor }),
    ).rejects.toThrow(/sendiri/);
    await expect(
      setUserDisabled(db, { id: adminId, disabled: true, actor }),
    ).rejects.toThrow(/sendiri/);

    await updateUserRole(db, { id, role: "admin", actor });
    await updateUserRole(db, { id, role: "editor", actor });
    await setUserDisabled(db, { id, disabled: true, actor });
    expect(
      (
        await login(db, {
          email: "rekan@fourease.id",
          password,
          ip: null,
          userAgent: null,
        })
      ).kind,
    ).toBe("invalid");
    await setUserDisabled(db, { id, disabled: false, actor });

    const fresh = await resetUserPassword(db, { id, actor });
    expect(fresh).not.toBe(password);

    // Rekan (admin) mencoba menurunkan admin terakhir yang lain: harus ditolak.
    await updateUserRole(db, { id, role: "admin", actor });
    await setUserDisabled(db, {
      id: adminId,
      disabled: true,
      actor: { userId: id },
    });
    await expect(
      setUserDisabled(db, { id, disabled: true, actor: { userId: adminId } }),
    ).rejects.toThrow();
    await setUserDisabled(db, {
      id: adminId,
      disabled: false,
      actor: { userId: id },
    });
    await expect(
      updateUserRole(db, {
        id: adminId,
        role: "editor",
        actor: { userId: id },
      }),
    ).resolves.toBeUndefined();
    await expect(
      updateUserRole(db, { id, role: "editor", actor: { userId: adminId } }),
    ).rejects.toThrow();

    const log = await listAuditLog(db, 50);
    expect(log.map((entry) => entry.action)).toEqual(
      expect.arrayContaining([
        "user.created",
        "user.role_changed",
        "user.disabled",
        "user.password_reset",
      ]),
    );
  });
});
