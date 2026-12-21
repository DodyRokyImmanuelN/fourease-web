import pg from "pg";
import { WEB_APP_ROLE, WEB_OWNER_ROLE, WEB_SCHEMA } from "./roles";

/**
 * Persiapan sekali di awal (butuh superuser): membuat dua user dan database website.
 * Di server, langkah yang sama dijalankan oleh deploy/web-db-bootstrap.sh lewat psql.
 * Versi ini dipakai untuk test dan database lokal (npm run db:dev).
 * Aman dijalankan berulang: yang sudah ada tidak dibuat ulang, password diperbarui.
 */
export async function bootstrapWebDatabase(options: {
  superuserUrl: string;
  database: string;
  ownerPassword: string;
  appPassword: string;
}): Promise<void> {
  if (!/^[a-z_][a-z0-9_]{0,62}$/.test(options.database)) {
    throw new Error(`Nama database tidak valid: ${options.database}`);
  }
  for (const password of [options.ownerPassword, options.appPassword]) {
    if (password.length < 16)
      throw new Error("Password database minimal 16 karakter.");
  }

  const admin = new pg.Client({ connectionString: options.superuserUrl });
  await admin.connect();
  try {
    for (const [role, password] of [
      [WEB_OWNER_ROLE, options.ownerPassword],
      [WEB_APP_ROLE, options.appPassword],
    ] as const) {
      const exists = await admin.query(
        "select 1 from pg_roles where rolname = $1",
        [role],
      );
      if (exists.rowCount === 0) await admin.query(`create role ${role}`);
      await admin.query(
        `alter role ${role} with login nosuperuser nocreatedb nocreaterole noreplication password ${admin.escapeLiteral(password)}`,
      );
    }
    await admin.query(
      `alter role ${WEB_APP_ROLE} set statement_timeout = '15s'`,
    );
    await admin.query(`alter role ${WEB_APP_ROLE} set lock_timeout = '5s'`);
    await admin.query(
      `alter role ${WEB_APP_ROLE} set idle_in_transaction_session_timeout = '60s'`,
    );
    await admin.query(
      `alter role ${WEB_APP_ROLE} set search_path = ${WEB_SCHEMA}`,
    );
    await admin.query(
      `alter role ${WEB_OWNER_ROLE} set search_path = ${WEB_SCHEMA}`,
    );

    const dbExists = await admin.query(
      "select 1 from pg_database where datname = $1",
      [options.database],
    );
    if (dbExists.rowCount === 0) {
      await admin.query(
        `create database ${options.database} owner ${WEB_OWNER_ROLE} encoding 'UTF8' template template0`,
      );
    }
    await admin.query(`revoke all on database ${options.database} from public`);
    await admin.query(
      `grant connect on database ${options.database} to ${WEB_OWNER_ROLE}, ${WEB_APP_ROLE}`,
    );
  } finally {
    await admin.end();
  }

  const url = new URL(options.superuserUrl);
  url.pathname = `/${options.database}`;
  const inDb = new pg.Client({ connectionString: url.toString() });
  await inDb.connect();
  try {
    // Schema public tidak dipakai. Data website ada di schema web.
    await inDb.query("revoke all on schema public from public");
  } finally {
    await inDb.end();
  }
}

/** Ganti user dan password di URL koneksi. */
export function urlFor(
  superuserUrl: string,
  database: string,
  user: string,
  password: string,
): string {
  const url = new URL(superuserUrl);
  url.username = user;
  url.password = password;
  url.pathname = `/${database}`;
  return url.toString();
}
