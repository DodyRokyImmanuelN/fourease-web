// @vitest-environment node
import { sql } from "kysely";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/create-db";
import { startTestDatabase } from "@/db/test-database";
import { parseEncryptionKey } from "./crypto";
import {
  AdminInputError,
  CHALLENGE_MAX_ATTEMPTS,
  RATE_MAX_FAILS_EMAIL,
  SESSION_IDLE_MS,
  changePassword,
  confirmTotpSetup,
  createAdminUser,
  getChallenge,
  login,
  logout,
  regenerateRecoveryCodes,
  remainingRecoveryCodes,
  resetTwoFactor,
  startTotpSetup,
  validateSession,
  verifyLogin,
} from "./service";
import { base32Decode, currentStep, totpCode } from "./totp";

const key = parseEncryptionKey("c".repeat(64));
const info = { ip: "203.0.113.7", userAgent: "vitest" };
const PASSWORD = "kuda-terbang-di-pekanbaru";

let db: Db;
let stop: () => Promise<void>;

beforeAll(async () => {
  ({ db, stop } = await startTestDatabase());
}, 120_000);
afterAll(async () => stop?.());

beforeEach(async () => {
  for (const table of [
    "admin_login_attempts",
    "admin_sessions",
    "admin_login_challenges",
    "admin_recovery_codes",
  ] as const) {
    await db.deleteFrom(table).execute();
  }
  // audit_log tidak bisa dihapus oleh user aplikasi (append-only), jadi akun
  // dihapus satu per satu dan referensinya di log menjadi NULL.
  await db.deleteFrom("admin_users").execute();
});

function codeAt(secret: string, now: Date, offset = 0): string {
  return totpCode(base32Decode(secret), currentStep(now) + offset);
}

/** Buat admin, login pertama, aktifkan 2FA. Mengembalikan rahasia dan sesi. */
async function enrolledAdmin(now = new Date()) {
  await createAdminUser(db, {
    email: "Kuro@Fourease.ID",
    name: "Kurohito",
    role: "admin",
    password: PASSWORD,
  });
  const first = await login(
    db,
    { email: "kuro@fourease.id", password: PASSWORD, ...info },
    now,
  );
  if (first.kind !== "challenge") throw new Error("harus challenge");
  expect(first.purpose).toBe("setup");
  const setup = await startTotpSetup(db, { token: first.token, key }, now);
  if (!setup) throw new Error("setup null");
  const done = await confirmTotpSetup(
    db,
    { token: first.token, code: codeAt(setup.secret, now), key, ...info },
    now,
  );
  if (done.kind !== "session") throw new Error(`gagal: ${done.kind}`);
  const userId = (await validateSession(db, done.token, now))!.user.id;
  const recoveryCodes = await regenerateRecoveryCodes(db, { userId, ip: null });
  return { secret: setup.secret, session: { ...done, recoveryCodes } };
}

describe("akun admin", () => {
  it("email disimpan huruf kecil, duplikat dan password lemah ditolak", async () => {
    await createAdminUser(db, {
      email: " Kuro@Fourease.ID ",
      name: "Kurohito",
      role: "admin",
      password: PASSWORD,
    });
    const row = await db
      .selectFrom("admin_users")
      .select(["email", "password_hash"])
      .executeTakeFirstOrThrow();
    expect(row.email).toBe("kuro@fourease.id");
    expect(row.password_hash).toMatch(/^\$argon2id\$/);

    await expect(
      createAdminUser(db, {
        email: "kuro@fourease.id",
        name: "X",
        role: "editor",
        password: PASSWORD,
      }),
    ).rejects.toThrow("sudah terdaftar");
    await expect(
      createAdminUser(db, {
        email: "b@fourease.id",
        name: "B",
        role: "editor",
        password: "pendek",
      }),
    ).rejects.toBeInstanceOf(AdminInputError);
  });
});

describe("login pertama dan aktivasi 2FA", () => {
  it("password benar → wajib aktifkan 2FA → sesi, lalu 10 kode cadangan", async () => {
    const now = new Date();
    const { secret, session } = await enrolledAdmin(now);
    expect(secret).toMatch(/^[A-Z2-7]{32}$/);
    expect(session.recoveryCodes).toHaveLength(10);
    expect(
      await remainingRecoveryCodes(
        db,
        (await validateSession(db, session.token, now))!.user.id,
      ),
    ).toBe(10);

    const active = await validateSession(db, session.token, now);
    expect(active?.user).toMatchObject({
      email: "kuro@fourease.id",
      role: "admin",
    });

    // Rahasia disimpan terenkripsi, bukan teks biasa.
    const row = await db
      .selectFrom("admin_users")
      .select("totp_secret_enc")
      .executeTakeFirstOrThrow();
    expect(row.totp_secret_enc?.toString("utf8")).not.toContain(secret);
    // Token sesi tidak disimpan apa adanya.
    const stored = await db
      .selectFrom("admin_sessions")
      .select("token_hash")
      .executeTakeFirstOrThrow();
    expect(stored.token_hash.toString("base64url")).not.toBe(session.token);
  });

  it("kode aktivasi salah 5 kali → tantangan hangus", async () => {
    await createAdminUser(db, {
      email: "a@fourease.id",
      name: "A",
      role: "editor",
      password: PASSWORD,
    });
    const first = await login(db, {
      email: "a@fourease.id",
      password: PASSWORD,
      ...info,
    });
    if (first.kind !== "challenge") throw new Error();
    await startTotpSetup(db, { token: first.token, key });
    for (let i = 1; i < CHALLENGE_MAX_ATTEMPTS; i++) {
      const r = await confirmTotpSetup(db, {
        token: first.token,
        code: "000000",
        key,
        ...info,
      });
      expect(r).toEqual({
        kind: "invalid",
        remaining: CHALLENGE_MAX_ATTEMPTS - i,
      });
    }
    expect(
      await confirmTotpSetup(db, {
        token: first.token,
        code: "000000",
        key,
        ...info,
      }),
    ).toEqual({ kind: "expired" });
    expect(await getChallenge(db, first.token)).toBeNull();
  });
});

describe("login dengan 2FA", () => {
  it("password salah dan email tidak terdaftar dijawab sama", async () => {
    await enrolledAdmin();
    expect(
      await login(db, {
        email: "kuro@fourease.id",
        password: "salah-salah-salah",
        ...info,
      }),
    ).toEqual({ kind: "invalid" });
    expect(
      await login(db, {
        email: "tidakada@fourease.id",
        password: PASSWORD,
        ...info,
      }),
    ).toEqual({ kind: "invalid" });
  });

  it("kode benar → sesi; kode yang sama tidak bisa dipakai lagi", async () => {
    const now = new Date();
    const { secret } = await enrolledAdmin(now);
    const later = new Date(now.getTime() + 60_000);
    const step1 = await login(
      db,
      { email: "kuro@fourease.id", password: PASSWORD, ...info },
      later,
    );
    if (step1.kind !== "challenge") throw new Error();
    expect(step1.purpose).toBe("verify");
    const code = codeAt(secret, later);
    const ok = await verifyLogin(
      db,
      { token: step1.token, code, key, ...info },
      later,
    );
    expect(ok.kind).toBe("session");

    const again = await login(
      db,
      { email: "kuro@fourease.id", password: PASSWORD, ...info },
      later,
    );
    if (again.kind !== "challenge") throw new Error();
    expect(
      await verifyLogin(db, { token: again.token, code, key, ...info }, later),
    ).toEqual({
      kind: "invalid",
      remaining: CHALLENGE_MAX_ATTEMPTS - 1,
    });
  });

  it("kode cadangan bisa dipakai sekali saja", async () => {
    const { session } = await enrolledAdmin();
    const recovery = session.recoveryCodes[0]!;
    const a = await login(db, {
      email: "kuro@fourease.id",
      password: PASSWORD,
      ...info,
    });
    if (a.kind !== "challenge") throw new Error();
    expect(
      (
        await verifyLogin(db, {
          token: a.token,
          code: recovery.toUpperCase(),
          key,
          ...info,
        })
      ).kind,
    ).toBe("session");

    const b = await login(db, {
      email: "kuro@fourease.id",
      password: PASSWORD,
      ...info,
    });
    if (b.kind !== "challenge") throw new Error();
    expect(
      (await verifyLogin(db, { token: b.token, code: recovery, key, ...info }))
        .kind,
    ).toBe("invalid");
  });

  it("terlalu banyak password salah → dibatasi, walaupun password benar", async () => {
    await enrolledAdmin();
    for (let i = 0; i < RATE_MAX_FAILS_EMAIL; i++) {
      await login(db, {
        email: "kuro@fourease.id",
        password: "salah-salah-salah",
        ...info,
      });
    }
    expect(
      await login(db, {
        email: "kuro@fourease.id",
        password: PASSWORD,
        ...info,
      }),
    ).toEqual({ kind: "rate_limited" });
    // Lewat 15 menit, boleh lagi.
    const later = new Date(Date.now() + 16 * 60 * 1000);
    expect(
      (
        await login(
          db,
          { email: "kuro@fourease.id", password: PASSWORD, ...info },
          later,
        )
      ).kind,
    ).toBe("challenge");
  });
});

describe("sesi", () => {
  it("habis kalau tidak dipakai 12 jam, dan logout menghapus sesi", async () => {
    const now = new Date();
    const { session } = await enrolledAdmin(now);
    expect(
      await validateSession(
        db,
        session.token,
        new Date(now.getTime() + SESSION_IDLE_MS - 1000),
      ),
    ).not.toBeNull();
    const idleFrom = new Date(now.getTime() + SESSION_IDLE_MS - 1000);
    expect(
      await validateSession(
        db,
        session.token,
        new Date(idleFrom.getTime() + SESSION_IDLE_MS + 1000),
      ),
    ).toBeNull();

    const other = await login(db, {
      email: "kuro@fourease.id",
      password: PASSWORD,
      ...info,
    });
    expect(other.kind).toBe("challenge");
  });

  it("logout", async () => {
    const { session } = await enrolledAdmin();
    await logout(db, session.token, info);
    expect(await validateSession(db, session.token)).toBeNull();
    const actions = await db
      .selectFrom("audit_log")
      .select("action")
      .orderBy("id", "desc")
      .limit(1)
      .execute();
    expect(actions[0]?.action).toBe("logout");
  });
});

describe("pengaturan akun", () => {
  it("ganti password mengeluarkan perangkat lain, sesi sekarang tetap", async () => {
    const now = new Date();
    const { secret, session } = await enrolledAdmin(now);
    const later = new Date(now.getTime() + 60_000);
    const c = await login(
      db,
      { email: "kuro@fourease.id", password: PASSWORD, ...info },
      later,
    );
    if (c.kind !== "challenge") throw new Error();
    const other = await verifyLogin(
      db,
      { token: c.token, code: codeAt(secret, later), key, ...info },
      later,
    );
    if (other.kind !== "session") throw new Error();

    const current = (await validateSession(db, session.token, later))!;
    expect(
      await changePassword(db, {
        session: current,
        currentPassword: "salah-salah-salah",
        newPassword: "x",
        ip: null,
      }),
    ).toEqual({ kind: "wrong_password" });
    expect(
      (
        await changePassword(db, {
          session: current,
          currentPassword: PASSWORD,
          newPassword: "pendek",
          ip: null,
        })
      ).kind,
    ).toBe("weak");
    expect(
      await changePassword(db, {
        session: current,
        currentPassword: PASSWORD,
        newPassword: "gajah-berenang-di-siak",
        ip: null,
      }),
    ).toEqual({ kind: "ok" });

    expect(await validateSession(db, session.token, later)).not.toBeNull();
    expect(await validateSession(db, other.token, later)).toBeNull();
  });

  it("buat ulang kode cadangan mengganti semua kode lama", async () => {
    const { session } = await enrolledAdmin();
    const user = (await validateSession(db, session.token))!.user;
    const fresh = await regenerateRecoveryCodes(db, {
      userId: user.id,
      ip: null,
    });
    expect(fresh).toHaveLength(10);
    expect(fresh).not.toContain(session.recoveryCodes[0]);
    expect(await remainingRecoveryCodes(db, user.id)).toBe(10);
  });

  it("reset 2FA dari server: sesi keluar, login berikutnya wajib aktivasi lagi", async () => {
    const { session } = await enrolledAdmin();
    expect(await resetTwoFactor(db, "KURO@fourease.id")).toBe(true);
    expect(await validateSession(db, session.token)).toBeNull();
    const again = await login(db, {
      email: "kuro@fourease.id",
      password: PASSWORD,
      ...info,
    });
    expect(again).toMatchObject({ kind: "challenge", purpose: "setup" });
    expect(await resetTwoFactor(db, "tidak@ada.id")).toBe(false);
  });

  it("log aktivitas tidak bisa diubah atau dihapus oleh website", async () => {
    await enrolledAdmin();
    await expect(db.deleteFrom("audit_log").execute()).rejects.toThrow(
      /permission denied/,
    );
    await expect(
      sql`update web.audit_log set action = 'x'`.execute(db),
    ).rejects.toThrow(/permission denied/);
  });
});
