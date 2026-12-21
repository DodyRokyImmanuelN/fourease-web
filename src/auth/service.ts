import { sql } from "kysely";
import type { Db } from "@/db/create-db";
import type { AdminRole } from "@/db/schema";
import { decrypt, encrypt, randomToken, sha256 } from "./crypto";
import {
  hashPassword,
  passwordProblem,
  verifyDummy,
  verifyPassword,
} from "./password";
import {
  generateRecoveryCodes,
  hashRecoveryCode,
  looksLikeRecoveryCode,
} from "./recovery";
import { generateTotpSecret, otpauthUri, verifyTotp } from "./totp";

export const SESSION_MAX_MS = 7 * 24 * 60 * 60 * 1000;
export const SESSION_IDLE_MS = 12 * 60 * 60 * 1000;
const SESSION_TOUCH_MS = 5 * 60 * 1000;
export const CHALLENGE_MS = 10 * 60 * 1000;
export const CHALLENGE_MAX_ATTEMPTS = 5;
export const RATE_WINDOW_MS = 15 * 60 * 1000;
export const RATE_MAX_FAILS_EMAIL = 5;
export const RATE_MAX_FAILS_IP = 20;

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
};

export type SessionUser = AdminUser & { mustChangePassword: boolean };

export type RequestInfo = { ip: string | null; userAgent: string | null };

export class AdminInputError extends Error {
  override name = "AdminInputError";
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function short(value: string | null, max: number): string | null {
  return value === null ? null : value.slice(0, max);
}

export async function audit(
  db: Db,
  entry: {
    userId: string | null;
    action: string;
    target?: string | null;
    detail?: Record<string, unknown>;
    ip?: string | null;
  },
): Promise<void> {
  await db
    .insertInto("audit_log")
    .values({
      user_id: entry.userId,
      action: entry.action,
      target: entry.target ?? null,
      detail: JSON.stringify(entry.detail ?? {}),
      ip: short(entry.ip ?? null, 100),
    })
    .execute();
}

// ---------- Akun ----------

export async function createAdminUser(
  db: Db,
  input: { email: string; name: string; role: AdminRole; password: string },
  actor: { userId: string | null; ip?: string | null } = { userId: null },
): Promise<string> {
  const email = normalizeEmail(input.email);
  const name = input.name.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new AdminInputError("Email tidak valid.");
  if (name.length === 0 || name.length > 100)
    throw new AdminInputError("Nama wajib diisi (maksimal 100 karakter).");
  const problem = passwordProblem(input.password, { email, name });
  if (problem) throw new AdminInputError(problem);

  const existing = await db
    .selectFrom("admin_users")
    .select("id")
    .where("email", "=", email)
    .executeTakeFirst();
  if (existing) throw new AdminInputError("Email sudah terdaftar.");

  const row = await db
    .insertInto("admin_users")
    .values({
      email,
      name,
      role: input.role,
      password_hash: await hashPassword(input.password),
    })
    .returning("id")
    .executeTakeFirstOrThrow();
  await audit(db, {
    userId: actor.userId,
    action: "user.created",
    target: email,
    detail: { role: input.role },
    ip: actor.ip ?? null,
  });
  return row.id;
}

// ---------- Login tahap 1: email + password ----------

export type LoginResult =
  | { kind: "rate_limited" }
  | { kind: "invalid" }
  | { kind: "challenge"; token: string; purpose: "verify" | "setup" };

async function recentFails(
  db: Db,
  column: "email" | "ip",
  value: string,
  now: Date,
): Promise<number> {
  const since = new Date(now.getTime() - RATE_WINDOW_MS);
  const row = await db
    .selectFrom("admin_login_attempts")
    .select((eb) => eb.fn.countAll<string>().as("n"))
    .where(column, "=", value)
    .where("success", "=", false)
    .where("created_at", ">", since)
    .executeTakeFirstOrThrow();
  return Number(row.n);
}

export async function login(
  db: Db,
  input: { email: string; password: string } & RequestInfo,
  now: Date = new Date(),
): Promise<LoginResult> {
  const email = normalizeEmail(input.email).slice(0, 254);
  const ip = short(input.ip, 100);

  // Bersih-bersih catatan lama (lebih dari 1 hari) dan tantangan kedaluwarsa.
  await db
    .deleteFrom("admin_login_attempts")
    .where("created_at", "<", new Date(now.getTime() - 24 * 60 * 60 * 1000))
    .execute();
  await db
    .deleteFrom("admin_login_challenges")
    .where("expires_at", "<", now)
    .execute();

  if (
    (await recentFails(db, "email", email, now)) >= RATE_MAX_FAILS_EMAIL ||
    (ip !== null && (await recentFails(db, "ip", ip, now)) >= RATE_MAX_FAILS_IP)
  ) {
    return { kind: "rate_limited" };
  }

  const user = await db
    .selectFrom("admin_users")
    .select(["id", "password_hash", "totp_enabled_at", "disabled_at"])
    .where("email", "=", email)
    .executeTakeFirst();

  let ok = false;
  if (user && user.disabled_at === null) {
    const result = await verifyPassword(input.password, user.password_hash);
    ok = result.ok;
    if (ok && result.needsRehash) {
      await db
        .updateTable("admin_users")
        .set({ password_hash: await hashPassword(input.password) })
        .where("id", "=", user.id)
        .execute();
    }
  } else {
    await verifyDummy(input.password);
  }

  await db
    .insertInto("admin_login_attempts")
    .values({ email, ip, success: ok, created_at: now })
    .execute();

  if (!ok || !user) {
    if (user) await audit(db, { userId: user.id, action: "login.failed", ip });
    return { kind: "invalid" };
  }

  const token = randomToken();
  const purpose = user.totp_enabled_at ? "verify" : "setup";
  await db
    .insertInto("admin_login_challenges")
    .values({
      token_hash: sha256(token),
      user_id: user.id,
      purpose,
      expires_at: new Date(now.getTime() + CHALLENGE_MS),
    })
    .execute();
  return { kind: "challenge", token, purpose };
}

// ---------- Tantangan (antara password dan 2FA) ----------

export type Challenge = {
  tokenHash: Buffer;
  purpose: "verify" | "setup";
  attempts: number;
  user: AdminUser & {
    totpSecretEnc: Buffer | null;
    totpPendingEnc: Buffer | null;
    totpLastStep: number | null;
  };
};

export async function getChallenge(
  db: Db,
  token: string,
  now: Date = new Date(),
): Promise<Challenge | null> {
  const row = await db
    .selectFrom("admin_login_challenges as c")
    .innerJoin("admin_users as u", "u.id", "c.user_id")
    .select([
      "c.token_hash",
      "c.purpose",
      "c.attempts",
      "c.expires_at",
      "u.id",
      "u.email",
      "u.name",
      "u.role",
      "u.disabled_at",
      "u.totp_secret_enc",
      "u.totp_pending_enc",
      "u.totp_last_step",
    ])
    .where("c.token_hash", "=", sha256(token))
    .executeTakeFirst();
  if (
    !row ||
    row.expires_at <= now ||
    row.disabled_at !== null ||
    row.attempts >= CHALLENGE_MAX_ATTEMPTS
  ) {
    return null;
  }
  return {
    tokenHash: row.token_hash,
    purpose: row.purpose,
    attempts: row.attempts,
    user: {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
      totpSecretEnc: row.totp_secret_enc,
      totpPendingEnc: row.totp_pending_enc,
      totpLastStep:
        row.totp_last_step === null ? null : Number(row.totp_last_step),
    },
  };
}

async function failChallenge(db: Db, challenge: Challenge): Promise<number> {
  const attempts = challenge.attempts + 1;
  if (attempts >= CHALLENGE_MAX_ATTEMPTS) {
    await db
      .deleteFrom("admin_login_challenges")
      .where("token_hash", "=", challenge.tokenHash)
      .execute();
  } else {
    await db
      .updateTable("admin_login_challenges")
      .set({ attempts })
      .where("token_hash", "=", challenge.tokenHash)
      .execute();
  }
  return CHALLENGE_MAX_ATTEMPTS - attempts;
}

export type SessionIssued = { kind: "session"; token: string; expiresAt: Date };

async function issueSession(
  db: Db,
  userId: string,
  info: RequestInfo,
  now: Date,
): Promise<SessionIssued> {
  const token = randomToken();
  const expiresAt = new Date(now.getTime() + SESSION_MAX_MS);
  await db
    .insertInto("admin_sessions")
    .values({
      token_hash: sha256(token),
      user_id: userId,
      created_at: now,
      last_seen_at: now,
      expires_at: expiresAt,
      ip: short(info.ip, 100),
      user_agent: short(info.userAgent, 500),
    })
    .execute();
  await db
    .updateTable("admin_users")
    .set({ last_login_at: now })
    .where("id", "=", userId)
    .execute();
  await db.deleteFrom("admin_sessions").where("expires_at", "<", now).execute();
  return { kind: "session", token, expiresAt };
}

// ---------- Login tahap 2: kode 2FA atau kode cadangan ----------

export type VerifyResult =
  SessionIssued | { kind: "expired" } | { kind: "invalid"; remaining: number };

export async function verifyLogin(
  db: Db,
  input: { token: string; code: string; key: Buffer } & RequestInfo,
  now: Date = new Date(),
): Promise<VerifyResult> {
  const challenge = await getChallenge(db, input.token, now);
  if (
    !challenge ||
    challenge.purpose !== "verify" ||
    !challenge.user.totpSecretEnc
  ) {
    return { kind: "expired" };
  }
  const code = input.code.trim().replace(/\s/g, "");
  const userId = challenge.user.id;

  let method: "totp" | "recovery" | null = null;
  if (/^\d{6}$/.test(code)) {
    const secret = decrypt(challenge.user.totpSecretEnc, input.key);
    const step = verifyTotp(secret, code, {
      now,
      lastStep: challenge.user.totpLastStep,
    });
    if (step !== null) {
      // Kunci langkah ini: kode yang sama tidak bisa dipakai lagi.
      const updated = await db
        .updateTable("admin_users")
        .set({ totp_last_step: step })
        .where("id", "=", userId)
        .where((eb) =>
          eb.or([
            eb("totp_last_step", "is", null),
            eb("totp_last_step", "<", String(step)),
          ]),
        )
        .executeTakeFirst();
      if (Number(updated.numUpdatedRows) === 1) method = "totp";
    }
  } else if (looksLikeRecoveryCode(code)) {
    const used = await db
      .updateTable("admin_recovery_codes")
      .set({ used_at: now })
      .where("user_id", "=", userId)
      .where("code_hash", "=", hashRecoveryCode(code))
      .where("used_at", "is", null)
      .executeTakeFirst();
    if (Number(used.numUpdatedRows) === 1) method = "recovery";
  }

  if (method === null) {
    const remaining = await failChallenge(db, challenge);
    await audit(db, { userId, action: "login.2fa_failed", ip: input.ip });
    return remaining > 0 ? { kind: "invalid", remaining } : { kind: "expired" };
  }

  await db
    .deleteFrom("admin_login_challenges")
    .where("token_hash", "=", challenge.tokenHash)
    .execute();
  const session = await issueSession(db, userId, input, now);
  await audit(db, {
    userId,
    action: method === "recovery" ? "login.recovery_code" : "login",
    ip: input.ip,
  });
  return session;
}

// ---------- Aktivasi 2FA (login pertama) ----------

export async function startTotpSetup(
  db: Db,
  input: { token: string; key: Buffer },
  now: Date = new Date(),
): Promise<{ secret: string; uri: string; email: string } | null> {
  const challenge = await getChallenge(db, input.token, now);
  if (!challenge || challenge.purpose !== "setup") return null;
  let secret: string;
  if (challenge.user.totpPendingEnc) {
    secret = decrypt(challenge.user.totpPendingEnc, input.key);
  } else {
    secret = generateTotpSecret();
    await db
      .updateTable("admin_users")
      .set({ totp_pending_enc: encrypt(secret, input.key) })
      .where("id", "=", challenge.user.id)
      .execute();
  }
  return {
    secret,
    uri: otpauthUri({
      issuer: "Fourease",
      account: challenge.user.email,
      secret,
    }),
    email: challenge.user.email,
  };
}

async function replaceRecoveryCodes(db: Db, userId: string): Promise<string[]> {
  const codes = generateRecoveryCodes();
  await db
    .deleteFrom("admin_recovery_codes")
    .where("user_id", "=", userId)
    .execute();
  await db
    .insertInto("admin_recovery_codes")
    .values(
      codes.map((code) => ({
        user_id: userId,
        code_hash: hashRecoveryCode(code),
        used_at: null,
      })),
    )
    .execute();
  return codes;
}

export type SetupResult =
  SessionIssued | { kind: "expired" } | { kind: "invalid"; remaining: number };

export async function confirmTotpSetup(
  db: Db,
  input: { token: string; code: string; key: Buffer } & RequestInfo,
  now: Date = new Date(),
): Promise<SetupResult> {
  const challenge = await getChallenge(db, input.token, now);
  if (
    !challenge ||
    challenge.purpose !== "setup" ||
    !challenge.user.totpPendingEnc
  ) {
    return { kind: "expired" };
  }
  const secret = decrypt(challenge.user.totpPendingEnc, input.key);
  const step = verifyTotp(secret, input.code.trim(), { now });
  if (step === null) {
    const remaining = await failChallenge(db, challenge);
    return remaining > 0 ? { kind: "invalid", remaining } : { kind: "expired" };
  }

  const userId = challenge.user.id;
  return db.transaction().execute(async (trx) => {
    await trx
      .updateTable("admin_users")
      .set({
        totp_secret_enc: challenge.user.totpPendingEnc,
        totp_pending_enc: null,
        totp_enabled_at: now,
        totp_last_step: step,
      })
      .where("id", "=", userId)
      .execute();
    // Kode cadangan dibuat terpisah di halaman kode cadangan, supaya bisa
    // ditampilkan dengan aman tanpa ikut hilang saat halaman dimuat ulang.
    await trx
      .deleteFrom("admin_recovery_codes")
      .where("user_id", "=", userId)
      .execute();
    await trx
      .deleteFrom("admin_login_challenges")
      .where("token_hash", "=", challenge.tokenHash)
      .execute();
    const session = await issueSession(trx, userId, input, now);
    await audit(trx, { userId, action: "2fa.enabled", ip: input.ip });
    return session;
  });
}

// ---------- Sesi ----------

export type ActiveSession = { tokenHash: Buffer; user: SessionUser };

export async function validateSession(
  db: Db,
  token: string,
  now: Date = new Date(),
): Promise<ActiveSession | null> {
  const tokenHash = sha256(token);
  const row = await db
    .selectFrom("admin_sessions as s")
    .innerJoin("admin_users as u", "u.id", "s.user_id")
    .select([
      "s.expires_at",
      "s.last_seen_at",
      "u.id",
      "u.email",
      "u.name",
      "u.role",
      "u.disabled_at",
      "u.totp_enabled_at",
      "u.must_change_password",
    ])
    .where("s.token_hash", "=", tokenHash)
    .executeTakeFirst();
  if (!row) return null;
  const idle = now.getTime() - row.last_seen_at.getTime();
  if (
    row.expires_at <= now ||
    idle > SESSION_IDLE_MS ||
    row.disabled_at !== null ||
    row.totp_enabled_at === null
  ) {
    await db
      .deleteFrom("admin_sessions")
      .where("token_hash", "=", tokenHash)
      .execute();
    return null;
  }
  if (idle > SESSION_TOUCH_MS) {
    await db
      .updateTable("admin_sessions")
      .set({ last_seen_at: now })
      .where("token_hash", "=", tokenHash)
      .execute();
  }
  return {
    tokenHash,
    user: {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
      mustChangePassword: row.must_change_password,
    },
  };
}

export async function logout(
  db: Db,
  token: string,
  info: RequestInfo,
): Promise<void> {
  const deleted = await db
    .deleteFrom("admin_sessions")
    .where("token_hash", "=", sha256(token))
    .returning("user_id")
    .executeTakeFirst();
  if (deleted)
    await audit(db, { userId: deleted.user_id, action: "logout", ip: info.ip });
}

/** Keluarkan semua sesi pengguna, kecuali sesi yang sedang dipakai (kalau diberikan). */
export async function revokeSessions(
  db: Db,
  userId: string,
  keep: Buffer | null,
): Promise<number> {
  let query = db.deleteFrom("admin_sessions").where("user_id", "=", userId);
  if (keep) query = query.where("token_hash", "!=", keep);
  const result = await query.executeTakeFirst();
  return Number(result.numDeletedRows);
}

// ---------- Pengaturan akun ----------

export type ChangePasswordResult =
  | { kind: "ok" }
  | { kind: "wrong_password" }
  | { kind: "weak"; message: string };

export async function changePassword(
  db: Db,
  input: {
    session: ActiveSession;
    currentPassword: string;
    newPassword: string;
    ip: string | null;
  },
): Promise<ChangePasswordResult> {
  const user = await db
    .selectFrom("admin_users")
    .select(["password_hash"])
    .where("id", "=", input.session.user.id)
    .executeTakeFirstOrThrow();
  const check = await verifyPassword(input.currentPassword, user.password_hash);
  if (!check.ok) {
    await audit(db, {
      userId: input.session.user.id,
      action: "password.change_failed",
      ip: input.ip,
    });
    return { kind: "wrong_password" };
  }
  const problem = passwordProblem(input.newPassword, input.session.user);
  if (problem) return { kind: "weak", message: problem };
  if (input.newPassword === input.currentPassword)
    return { kind: "weak", message: "Password baru harus berbeda." };

  await db
    .updateTable("admin_users")
    .set({
      password_hash: await hashPassword(input.newPassword),
      password_changed_at: sql`now()`,
      must_change_password: false,
    })
    .where("id", "=", input.session.user.id)
    .execute();
  const revoked = await revokeSessions(
    db,
    input.session.user.id,
    input.session.tokenHash,
  );
  await audit(db, {
    userId: input.session.user.id,
    action: "password.changed",
    detail: { sessions_revoked: revoked },
    ip: input.ip,
  });
  return { kind: "ok" };
}

export async function regenerateRecoveryCodes(
  db: Db,
  input: { userId: string; ip: string | null },
): Promise<string[]> {
  return db.transaction().execute(async (trx) => {
    const codes = await replaceRecoveryCodes(trx, input.userId);
    await audit(trx, {
      userId: input.userId,
      action: "2fa.recovery_regenerated",
      ip: input.ip,
    });
    return codes;
  });
}

export async function remainingRecoveryCodes(
  db: Db,
  userId: string,
): Promise<number> {
  const row = await db
    .selectFrom("admin_recovery_codes")
    .select((eb) => eb.fn.countAll<string>().as("n"))
    .where("user_id", "=", userId)
    .where("used_at", "is", null)
    .executeTakeFirstOrThrow();
  return Number(row.n);
}

// ---------- Pemulihan oleh pengelola server (skrip admin) ----------

/** Matikan 2FA dan keluarkan semua sesi. Login berikutnya wajib mengaktifkan 2FA lagi. */
export async function resetTwoFactor(db: Db, email: string): Promise<boolean> {
  const target = normalizeEmail(email);
  return db.transaction().execute(async (trx) => {
    const user = await trx
      .updateTable("admin_users")
      .set({
        totp_secret_enc: null,
        totp_pending_enc: null,
        totp_enabled_at: null,
        totp_last_step: null,
      })
      .where("email", "=", target)
      .returning("id")
      .executeTakeFirst();
    if (!user) return false;
    await trx
      .deleteFrom("admin_recovery_codes")
      .where("user_id", "=", user.id)
      .execute();
    await revokeSessions(trx, user.id, null);
    await audit(trx, { userId: null, action: "2fa.reset_by_server", target });
    return true;
  });
}

export async function resetPassword(
  db: Db,
  email: string,
  newPassword: string,
): Promise<boolean> {
  const target = normalizeEmail(email);
  const problem = passwordProblem(newPassword, { email: target });
  if (problem) throw new AdminInputError(problem);
  const hash = await hashPassword(newPassword);
  return db.transaction().execute(async (trx) => {
    const user = await trx
      .updateTable("admin_users")
      .set({ password_hash: hash, password_changed_at: sql`now()` })
      .where("email", "=", target)
      .returning("id")
      .executeTakeFirst();
    if (!user) return false;
    await revokeSessions(trx, user.id, null);
    await audit(trx, {
      userId: null,
      action: "password.reset_by_server",
      target,
    });
    return true;
  });
}
