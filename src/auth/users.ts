import { randomBytes } from "node:crypto";
import { sql } from "kysely";
import type { Db } from "@/db/create-db";
import type { AdminRole } from "@/db/schema";
import { hashPassword } from "./password";
import {
  AdminInputError,
  audit,
  createAdminUser,
  revokeSessions,
} from "./service";

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

/** Password sementara untuk akun baru atau reset: xxxx-xxxx-xxxx-xxxx. */
export function temporaryPassword(): string {
  const bytes = randomBytes(16);
  let raw = "";
  for (const byte of bytes) raw += ALPHABET[byte % ALPHABET.length];
  return raw.match(/.{4}/g)!.join("-");
}

export type UserRow = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  twoFactor: boolean;
  disabled: boolean;
  mustChangePassword: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
};

export async function listUsers(db: Db): Promise<UserRow[]> {
  const rows = await db
    .selectFrom("admin_users")
    .select([
      "id",
      "email",
      "name",
      "role",
      "totp_enabled_at",
      "disabled_at",
      "must_change_password",
      "last_login_at",
      "created_at",
    ])
    .orderBy("created_at")
    .execute();
  return rows.map((row) => ({
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    twoFactor: row.totp_enabled_at !== null,
    disabled: row.disabled_at !== null,
    mustChangePassword: row.must_change_password,
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
  }));
}

type Actor = { userId: string; ip?: string | null };

async function target(db: Db, id: string) {
  const user = await db
    .selectFrom("admin_users")
    .select(["id", "email", "role", "disabled_at"])
    .where("id", "=", id)
    .executeTakeFirst();
  if (!user) throw new AdminInputError("Akun tidak ditemukan.");
  return user;
}

/** Pastikan masih ada minimal satu admin aktif selain akun ini. */
async function assertAnotherActiveAdmin(db: Db, exceptId: string) {
  const row = await db
    .selectFrom("admin_users")
    .select((eb) => eb.fn.countAll<string>().as("n"))
    .where("role", "=", "admin")
    .where("disabled_at", "is", null)
    .where("id", "!=", exceptId)
    .executeTakeFirstOrThrow();
  if (Number(row.n) === 0) {
    throw new AdminInputError(
      "Harus ada minimal satu admin aktif. Jadikan akun lain admin dulu.",
    );
  }
}

export async function createUserByAdmin(
  db: Db,
  input: { email: string; name: string; role: AdminRole; actor: Actor },
): Promise<{ id: string; password: string }> {
  const password = temporaryPassword();
  const id = await createAdminUser(
    db,
    { email: input.email, name: input.name, role: input.role, password },
    { userId: input.actor.userId, ip: input.actor.ip ?? null },
  );
  await db
    .updateTable("admin_users")
    .set({ must_change_password: true })
    .where("id", "=", id)
    .execute();
  return { id, password };
}

/** Ganti nama sendiri. Nama ini juga tampil sebagai penulis artikel. */
export async function updateOwnName(
  db: Db,
  input: { name: string; actor: Actor },
): Promise<string> {
  const name = input.name.replace(/\s+/g, " ").trim();
  if (name.length < 2 || name.length > 100)
    throw new AdminInputError("Nama harus 2 sampai 100 huruf.");
  await db
    .updateTable("admin_users")
    .set({ name })
    .where("id", "=", input.actor.userId)
    .execute();
  await audit(db, {
    userId: input.actor.userId,
    action: "user.renamed",
    target: name,
    ip: input.actor.ip ?? null,
  });
  return name;
}

export async function updateUserRole(
  db: Db,
  input: { id: string; role: AdminRole; actor: Actor },
): Promise<void> {
  const user = await target(db, input.id);
  if (user.role === input.role) return;
  if (input.id === input.actor.userId)
    throw new AdminInputError("Kamu tidak bisa mengubah peranmu sendiri.");
  if (user.role === "admin") await assertAnotherActiveAdmin(db, input.id);
  await db
    .updateTable("admin_users")
    .set({ role: input.role })
    .where("id", "=", input.id)
    .execute();
  await audit(db, {
    userId: input.actor.userId,
    action: "user.role_changed",
    target: user.email,
    detail: { role: input.role },
    ip: input.actor.ip ?? null,
  });
}

export async function setUserDisabled(
  db: Db,
  input: { id: string; disabled: boolean; actor: Actor },
): Promise<void> {
  const user = await target(db, input.id);
  if (input.id === input.actor.userId)
    throw new AdminInputError("Kamu tidak bisa menonaktifkan akunmu sendiri.");
  if (input.disabled && user.role === "admin")
    await assertAnotherActiveAdmin(db, input.id);
  await db
    .updateTable("admin_users")
    .set({ disabled_at: input.disabled ? sql`now()` : null })
    .where("id", "=", input.id)
    .execute();
  if (input.disabled) await revokeSessions(db, input.id, null);
  await audit(db, {
    userId: input.actor.userId,
    action: input.disabled ? "user.disabled" : "user.enabled",
    target: user.email,
    ip: input.actor.ip ?? null,
  });
}

/** Password sementara baru, wajib diganti saat login berikutnya. Semua sesi dikeluarkan. */
export async function resetUserPassword(
  db: Db,
  input: { id: string; actor: Actor },
): Promise<string> {
  const user = await target(db, input.id);
  if (input.id === input.actor.userId)
    throw new AdminInputError(
      "Untuk akunmu sendiri, ganti password lewat halaman Akun saya.",
    );
  const password = temporaryPassword();
  await db
    .updateTable("admin_users")
    .set({
      password_hash: await hashPassword(password),
      password_changed_at: sql`now()`,
      must_change_password: true,
    })
    .where("id", "=", input.id)
    .execute();
  await revokeSessions(db, input.id, null);
  await audit(db, {
    userId: input.actor.userId,
    action: "user.password_reset",
    target: user.email,
    ip: input.actor.ip ?? null,
  });
  return password;
}

/** Matikan 2FA (misalnya HP hilang). Login berikutnya wajib aktivasi lagi. */
export async function resetUserTwoFactor(
  db: Db,
  input: { id: string; actor: Actor },
): Promise<void> {
  const user = await target(db, input.id);
  if (input.id === input.actor.userId)
    throw new AdminInputError(
      "2FA akunmu sendiri tidak bisa direset dari sini. Pakai kode cadangan, atau minta admin lain.",
    );
  await db.transaction().execute(async (trx) => {
    await trx
      .updateTable("admin_users")
      .set({
        totp_secret_enc: null,
        totp_pending_enc: null,
        totp_enabled_at: null,
        totp_last_step: null,
      })
      .where("id", "=", input.id)
      .execute();
    await trx
      .deleteFrom("admin_recovery_codes")
      .where("user_id", "=", input.id)
      .execute();
    await revokeSessions(trx, input.id, null);
    await audit(trx, {
      userId: input.actor.userId,
      action: "user.2fa_reset",
      target: user.email,
      ip: input.actor.ip ?? null,
    });
  });
}

export type AuditEntry = {
  id: string;
  action: string;
  target: string | null;
  detail: unknown;
  ip: string | null;
  createdAt: Date;
  userName: string | null;
  userEmail: string | null;
};

export async function countAuditLog(db: Db): Promise<number> {
  const row = await db
    .selectFrom("audit_log")
    .select((eb) => eb.fn.countAll<string>().as("n"))
    .executeTakeFirstOrThrow();
  return Number(row.n);
}

export async function listAuditLog(
  db: Db,
  limit = 200,
  offset = 0,
): Promise<AuditEntry[]> {
  const rows = await db
    .selectFrom("audit_log as l")
    .leftJoin("admin_users as u", "u.id", "l.user_id")
    .select([
      "l.id",
      "l.action",
      "l.target",
      "l.detail",
      "l.ip",
      "l.created_at",
      "u.name",
      "u.email",
    ])
    .orderBy("l.id", "desc")
    .limit(limit)
    .offset(offset)
    .execute();
  return rows.map((row) => ({
    id: row.id,
    action: row.action,
    target: row.target,
    detail: row.detail,
    ip: row.ip,
    createdAt: row.created_at,
    userName: row.name,
    userEmail: row.email,
  }));
}
