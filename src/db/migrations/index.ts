import type { Migration } from "kysely/migration";
import * as m0001 from "./0001_init";

/**
 * Daftar migrasi, urut berdasarkan nama. Ditulis manual (bukan dibaca dari folder)
 * supaya skrip migrasi bisa dibundel jadi satu file di image Docker.
 */
export const migrations: Record<string, Migration> = {
  "0001_init": m0001,
};
