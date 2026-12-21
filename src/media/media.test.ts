// @vitest-environment node
import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/create-db";
import { startTestDatabase } from "@/db/test-database";
import { MediaInputError, processImage } from "./process";
import {
  deleteMedia,
  getMedia,
  listMedia,
  mediaPath,
  saveMedia,
  updateMediaAlt,
} from "./service";

function image(
  width: number,
  height: number,
  format: "jpeg" | "png" | "webp" | "gif" = "png",
) {
  return sharp({
    create: { width, height, channels: 3, background: "#0e7a4e" },
  })
    .toFormat(format)
    .toBuffer();
}

describe("olah gambar", () => {
  it("PNG besar diperkecil maksimal 2400 px dan disimpan sebagai WebP", async () => {
    const out = await processImage(await image(4000, 3000));
    expect(out.width).toBe(2400);
    expect(out.height).toBe(1800);
    expect((await sharp(out.data).metadata()).format).toBe("webp");
  });

  it("gambar kecil tidak diperbesar", async () => {
    const out = await processImage(await image(640, 480, "jpeg"));
    expect([out.width, out.height]).toEqual([640, 480]);
  });

  it("foto HP diputar sesuai orientasi, lalu EXIF dan GPS dibuang", async () => {
    // Foto 600x400 dengan tanda orientasi 6 (harus diputar 90°) dan data GPS.
    const photo = await sharp({
      create: { width: 600, height: 400, channels: 3, background: "#f2c94c" },
    })
      .jpeg()
      .withMetadata({
        orientation: 6,
        exif: { IFD3: { GPSLatitudeRef: "N", GPSLatitude: "0/1 31/1 0/1" } },
      })
      .toBuffer();
    expect((await sharp(photo).metadata()).exif).toBeDefined();

    const out = await processImage(photo);
    expect([out.width, out.height]).toEqual([400, 600]);
    const meta = await sharp(out.data).metadata();
    expect(meta.exif).toBeUndefined();
    expect(meta.orientation).toBeUndefined();
  });

  it("SVG, file teks, dan file kosong ditolak", async () => {
    const svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>alert(1)</script></svg>',
    );
    await expect(processImage(svg)).rejects.toThrow(/SVG/);
    await expect(
      processImage(Buffer.from("bukan gambar")),
    ).rejects.toBeInstanceOf(MediaInputError);
    await expect(processImage(Buffer.alloc(0))).rejects.toThrow(/kosong/);
  });

  it("lebih dari 10 MB ditolak", async () => {
    await expect(
      processImage(Buffer.alloc(10 * 1024 * 1024 + 1)),
    ).rejects.toThrow(/10 MB/);
  });
});

describe("pustaka media", () => {
  let db: Db;
  let stop: () => Promise<void>;
  let dir: string;
  let userId: string;

  beforeAll(async () => {
    ({ db, stop } = await startTestDatabase());
    dir = await mkdtemp(path.join(tmpdir(), "fourease-media-"));
    const user = await db
      .insertInto("admin_users")
      .values({
        email: "kuro@fourease.id",
        name: "Kuro",
        role: "admin",
        password_hash: "$argon2id$v=19$m=1,t=1,p=1$AAAA$AAAA",
      })
      .returning("id")
      .executeTakeFirstOrThrow();
    userId = user.id;
  }, 120_000);
  afterAll(async () => {
    await stop?.();
    await rm(dir, { recursive: true, force: true });
  });
  beforeEach(async () => {
    await db.deleteFrom("media").execute();
  });

  it("simpan, tampilkan, ubah teks alternatif, lalu hapus beserta filenya", async () => {
    const item = await saveMedia(db, dir, {
      data: await image(1200, 800, "jpeg"),
      originalName: "../../foto kasir.jpg",
      alt: "  Layar   kasir apotek ",
      userId,
    });
    expect(item.fileName).toMatch(/^[0-9a-f-]{36}\.webp$/);
    expect(item.url).toBe(`/media/${item.fileName}`);
    expect(item.originalName).toBe("foto kasir.jpg");
    expect(item.alt).toBe("Layar kasir apotek");
    expect((await stat(mediaPath(dir, item.fileName))).size).toBe(
      item.sizeBytes,
    );

    const list = await listMedia(db, { limit: 10, offset: 0 });
    expect(list.total).toBe(1);
    expect(list.items[0]?.id).toBe(item.id);

    expect(
      await updateMediaAlt(db, { id: item.id, alt: "Dashboard stok", userId }),
    ).toBe(true);
    expect((await getMedia(db, item.id))?.alt).toBe("Dashboard stok");

    expect(await deleteMedia(db, dir, { id: item.id, userId })).toEqual({
      kind: "deleted",
    });
    expect(await getMedia(db, item.id)).toBeNull();
    expect(await readdir(dir)).toEqual([]);
    expect(await deleteMedia(db, dir, { id: item.id, userId })).toEqual({
      kind: "not_found",
    });
  });

  it("gambar yang ditolak tidak meninggalkan file atau data", async () => {
    await expect(
      saveMedia(db, dir, {
        data: Buffer.from("x"),
        originalName: "a.png",
        alt: "",
        userId,
      }),
    ).rejects.toBeInstanceOf(MediaInputError);
    expect(await readdir(dir)).toEqual([]);
    expect((await listMedia(db, { limit: 10, offset: 0 })).total).toBe(0);
  });

  it("nama file hanya boleh pola acak .webp (tidak bisa keluar folder)", () => {
    expect(() => mediaPath(dir, "../../etc/passwd")).toThrow();
    expect(() => mediaPath(dir, "abc.webp")).toThrow();
  });
});
