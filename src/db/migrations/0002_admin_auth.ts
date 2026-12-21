import { sql, type Kysely } from "kysely";

/**
 * Login admin: akun, sesi, tantangan 2FA saat login, kode cadangan,
 * catatan percobaan login (untuk membatasi tebak password), dan log aktivitas.
 */
const statements = [
  `CREATE TABLE web.admin_users (
     id uuid PRIMARY KEY DEFAULT uuidv7(),
     email text NOT NULL UNIQUE
       CHECK (email = lower(email) AND length(email) BETWEEN 3 AND 254 AND position('@' in email) > 1),
     name text NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
     role text NOT NULL CHECK (role IN ('admin', 'editor')),
     password_hash text NOT NULL CHECK (password_hash LIKE '$argon2id$%'),
     password_changed_at timestamptz NOT NULL DEFAULT now(),
     -- Rahasia 2FA terenkripsi (AES-256-GCM, kunci di ADMIN_ENCRYPTION_KEY).
     totp_secret_enc bytea,
     totp_pending_enc bytea,
     totp_enabled_at timestamptz,
     -- Langkah waktu kode terakhir yang dipakai, supaya satu kode tidak bisa dipakai dua kali.
     totp_last_step bigint,
     disabled_at timestamptz,
     last_login_at timestamptz,
     created_at timestamptz NOT NULL DEFAULT now(),
     updated_at timestamptz NOT NULL DEFAULT now(),
     CHECK ((totp_enabled_at IS NULL) = (totp_secret_enc IS NULL))
   )`,
  `CREATE TRIGGER admin_users_updated_at BEFORE UPDATE ON web.admin_users
     FOR EACH ROW EXECUTE FUNCTION web.set_updated_at()`,

  // Token sesi hanya disimpan sebagai hash SHA-256. Kebocoran database tidak
  // membuat orang bisa memakai sesi yang sedang aktif.
  `CREATE TABLE web.admin_sessions (
     token_hash bytea PRIMARY KEY CHECK (length(token_hash) = 32),
     user_id uuid NOT NULL REFERENCES web.admin_users (id) ON DELETE CASCADE,
     created_at timestamptz NOT NULL DEFAULT now(),
     last_seen_at timestamptz NOT NULL DEFAULT now(),
     expires_at timestamptz NOT NULL,
     ip text CHECK (length(ip) <= 100),
     user_agent text CHECK (length(user_agent) <= 500)
   )`,
  `CREATE INDEX admin_sessions_user_idx ON web.admin_sessions (user_id)`,
  `CREATE INDEX admin_sessions_expires_idx ON web.admin_sessions (expires_at)`,

  // Tahap antara: password benar, menunggu kode 2FA (verify) atau aktivasi 2FA (setup).
  `CREATE TABLE web.admin_login_challenges (
     token_hash bytea PRIMARY KEY CHECK (length(token_hash) = 32),
     user_id uuid NOT NULL REFERENCES web.admin_users (id) ON DELETE CASCADE,
     purpose text NOT NULL CHECK (purpose IN ('verify', 'setup')),
     attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
     expires_at timestamptz NOT NULL,
     created_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE INDEX admin_login_challenges_user_idx ON web.admin_login_challenges (user_id)`,

  `CREATE TABLE web.admin_recovery_codes (
     id uuid PRIMARY KEY DEFAULT uuidv7(),
     user_id uuid NOT NULL REFERENCES web.admin_users (id) ON DELETE CASCADE,
     code_hash bytea NOT NULL CHECK (length(code_hash) = 32),
     used_at timestamptz,
     created_at timestamptz NOT NULL DEFAULT now(),
     UNIQUE (user_id, code_hash)
   )`,

  `CREATE TABLE web.admin_login_attempts (
     id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
     email text CHECK (length(email) <= 254),
     ip text CHECK (length(ip) <= 100),
     success boolean NOT NULL,
     created_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE INDEX admin_login_attempts_email_idx ON web.admin_login_attempts (email, created_at)`,
  `CREATE INDEX admin_login_attempts_ip_idx ON web.admin_login_attempts (ip, created_at)`,

  `CREATE TABLE web.audit_log (
     id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
     user_id uuid REFERENCES web.admin_users (id) ON DELETE SET NULL,
     action text NOT NULL CHECK (length(action) BETWEEN 1 AND 100),
     target text CHECK (length(target) <= 300),
     detail jsonb NOT NULL DEFAULT '{}'::jsonb,
     ip text CHECK (length(ip) <= 100),
     created_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE INDEX audit_log_created_idx ON web.audit_log (created_at DESC)`,
  // Log aktivitas hanya boleh ditambah, tidak bisa diubah atau dihapus oleh website.
  `REVOKE UPDATE, DELETE ON web.audit_log FROM web_app`,
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function up(db: Kysely<any>): Promise<void> {
  for (const statement of statements) {
    await sql.raw(statement).execute(db);
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function down(db: Kysely<any>): Promise<void> {
  for (const table of [
    "audit_log",
    "admin_login_attempts",
    "admin_recovery_codes",
    "admin_login_challenges",
    "admin_sessions",
    "admin_users",
  ]) {
    await sql.raw(`DROP TABLE IF EXISTS web.${table}`).execute(db);
  }
}
