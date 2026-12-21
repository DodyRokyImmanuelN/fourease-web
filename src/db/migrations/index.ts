import type { Migration } from "kysely/migration";
import * as m0001 from "./0001_init";
import * as m0002 from "./0002_admin_auth";
import * as m0003 from "./0003_media";

/**
 * Daftar migrasi, urut berdasarkan nama. Ditulis manual (bukan dibaca dari folder)
 * supaya skrip migrasi bisa dibundel jadi satu file di image Docker.
 */
export const migrations: Record<string, Migration> = {
  "0001_init": m0001,
  "0002_admin_auth": m0002,
  "0003_media": m0003,
};
