import type { ColumnType, Generated } from "kysely";

/**
 * Bentuk tabel di schema "web" untuk Kysely.
 * Tabel ditambahkan di sini setiap ada migrasi baru.
 */
type Timestamp = ColumnType<Date, Date | string | undefined, Date | string>;
type CreatedAt = ColumnType<Date, never, never>;

export type AdminRole = "admin" | "editor";

export interface AdminUsersTable {
  id: Generated<string>;
  email: string;
  name: string;
  role: AdminRole;
  password_hash: string;
  password_changed_at: Timestamp;
  totp_secret_enc: Buffer | null;
  totp_pending_enc: Buffer | null;
  totp_enabled_at: Date | null;
  totp_last_step: ColumnType<
    string | null,
    string | number | null,
    string | number | null
  >;
  disabled_at: Date | null;
  last_login_at: Date | null;
  created_at: CreatedAt;
  updated_at: CreatedAt;
}

export interface AdminSessionsTable {
  token_hash: Buffer;
  user_id: string;
  created_at: Timestamp;
  last_seen_at: Timestamp;
  expires_at: Date;
  ip: string | null;
  user_agent: string | null;
}

export interface AdminLoginChallengesTable {
  token_hash: Buffer;
  user_id: string;
  purpose: "verify" | "setup";
  attempts: Generated<number>;
  expires_at: Date;
  created_at: CreatedAt;
}

export interface AdminRecoveryCodesTable {
  id: Generated<string>;
  user_id: string;
  code_hash: Buffer;
  used_at: Date | null;
  created_at: CreatedAt;
}

export interface AdminLoginAttemptsTable {
  id: Generated<string>;
  email: string | null;
  ip: string | null;
  success: boolean;
  created_at: Timestamp;
}

export interface AuditLogTable {
  id: Generated<string>;
  user_id: string | null;
  action: string;
  target: string | null;
  detail: ColumnType<unknown, string | undefined, never>;
  ip: string | null;
  created_at: Timestamp;
}

export interface MediaTable {
  id: Generated<string>;
  file_name: string;
  original_name: string;
  alt: Generated<string>;
  width: number;
  height: number;
  size_bytes: number;
  uploaded_by: string | null;
  created_at: CreatedAt;
  updated_at: CreatedAt;
}

export interface Database {
  media: MediaTable;
  admin_users: AdminUsersTable;
  admin_sessions: AdminSessionsTable;
  admin_login_challenges: AdminLoginChallengesTable;
  admin_recovery_codes: AdminRecoveryCodesTable;
  admin_login_attempts: AdminLoginAttemptsTable;
  audit_log: AuditLogTable;
}
