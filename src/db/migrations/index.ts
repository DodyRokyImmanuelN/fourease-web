import type { Migration } from "kysely/migration";
import * as m0001 from "./0001_init";
import * as m0002 from "./0002_admin_auth";
import * as m0003 from "./0003_media";
import * as m0004 from "./0004_content";
import * as m0005 from "./0005_kebijakan_ringkas";
import * as m0006 from "./0006_syarat_tanpa_lokasi";
import * as m0007 from "./0007_pilihan_cookie";
import * as m0008 from "./0008_admin_baru";

/**
 * Daftar migrasi, urut berdasarkan nama. Ditulis manual (bukan dibaca dari folder)
 * supaya skrip migrasi bisa dibundel jadi satu file di image Docker.
 */
export const migrations: Record<string, Migration> = {
  "0001_init": m0001,
  "0002_admin_auth": m0002,
  "0003_media": m0003,
  "0004_content": m0004,
  "0005_kebijakan_ringkas": m0005,
  "0006_syarat_tanpa_lokasi": m0006,
  "0007_pilihan_cookie": m0007,
  "0008_admin_baru": m0008,
};
