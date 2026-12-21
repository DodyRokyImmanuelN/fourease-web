import { sql } from "kysely";
import { connection } from "next/server";
import { getDb } from "@/server/db";

/**
 * Cek kesehatan website dan database. Tidak menampilkan detail error ke publik,
 * hanya status ok atau tidak. Detailnya ada di log container.
 */
export async function GET() {
  await connection();
  let database = false;
  try {
    await sql`select 1`.execute(getDb());
    database = true;
  } catch (error) {
    console.error("[health] database tidak bisa dihubungi:", error);
  }
  return Response.json(
    { ok: database, database },
    {
      status: database ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
