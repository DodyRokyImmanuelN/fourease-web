/**
 * Alat pengelola akun admin dari terminal server.
 *
 * Di server (di dalam container web, memakai DATABASE_URL dari .env):
 *   docker compose run --rm web node admin.mjs buat
 *   docker compose run --rm web node admin.mjs daftar
 *   docker compose run --rm web node admin.mjs reset-2fa email@contoh.com
 *   docker compose run --rm web node admin.mjs reset-password email@contoh.com
 *   docker compose run --rm web node admin.mjs nonaktifkan email@contoh.com
 *   docker compose run --rm web node admin.mjs aktifkan email@contoh.com
 *
 * Di laptop: npm run admin -- buat
 */
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import {
  AdminInputError,
  audit,
  createAdminUser,
  normalizeEmail,
  resetPassword,
  resetTwoFactor,
  revokeSessions,
} from "../src/auth/service";
import { createDb, type Db } from "../src/db/create-db";

// Satu pembaca terminal untuk semua pertanyaan. Saat mengetik password,
// layar tidak menampilkan apa pun.
let muted = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!muted) process.stdout.write(chunk);
    done();
  },
});
const rl = createInterface({
  input: process.stdin,
  output,
  terminal: Boolean(process.stdin.isTTY),
});
const lines = rl[Symbol.asyncIterator]();

async function ask(question: string, hidden = false): Promise<string> {
  process.stdout.write(question);
  muted = hidden;
  const next = await lines.next();
  muted = false;
  if (hidden) process.stdout.write("\n");
  if (next.done) throw new AdminInputError("Input berakhir sebelum selesai.");
  return next.value;
}

async function askNewPassword(): Promise<string> {
  for (;;) {
    const first = await ask("Password (tidak terlihat saat diketik): ", true);
    const second = await ask("Ulangi password: ", true);
    if (first === second) return first;
    console.log("Password tidak sama, ulangi.\n");
  }
}

async function create(db: Db) {
  console.log("Membuat akun admin baru.\n");
  const email = (await ask("Email: ")).trim();
  const name = (await ask("Nama: ")).trim();
  const roleInput = (await ask("Peran [admin/editor] (default admin): "))
    .trim()
    .toLowerCase();
  const role = roleInput === "editor" ? "editor" : "admin";
  console.log(
    "\nPassword minimal 12 karakter. Paling mudah: beberapa kata acak, misalnya kuda-terbang-di-siak.",
  );
  const password = await askNewPassword();
  await createAdminUser(db, { email, name, role, password });
  console.log(
    `\nAkun ${normalizeEmail(email)} (${role}) dibuat. Login di /admin/login, lalu aktifkan 2FA.`,
  );
}

async function list(db: Db) {
  const users = await db
    .selectFrom("admin_users")
    .select([
      "email",
      "name",
      "role",
      "totp_enabled_at",
      "disabled_at",
      "last_login_at",
    ])
    .orderBy("created_at")
    .execute();
  if (users.length === 0) {
    console.log("Belum ada akun admin.");
    return;
  }
  for (const user of users) {
    const status = user.disabled_at ? "NONAKTIF" : "aktif";
    const twoFa = user.totp_enabled_at ? "2FA ya" : "2FA belum";
    const last = user.last_login_at
      ? user.last_login_at.toISOString().slice(0, 16).replace("T", " ")
      : "belum pernah";
    console.log(
      `${user.email}  ${user.name}  ${user.role}  ${status}  ${twoFa}  login terakhir: ${last}`,
    );
  }
}

async function setDisabled(db: Db, email: string, disabled: boolean) {
  const target = normalizeEmail(email);
  const user = await db
    .updateTable("admin_users")
    .set({ disabled_at: disabled ? new Date() : null })
    .where("email", "=", target)
    .returning("id")
    .executeTakeFirst();
  if (!user) throw new AdminInputError(`Akun ${target} tidak ditemukan.`);
  if (disabled) await revokeSessions(db, user.id, null);
  await audit(db, {
    userId: null,
    action: disabled ? "user.disabled_by_server" : "user.enabled_by_server",
    target,
  });
  console.log(`Akun ${target} ${disabled ? "dinonaktifkan" : "diaktifkan"}.`);
}

async function main() {
  const [command, email] = process.argv.slice(2);
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diisi.");
  const db = createDb(url, { max: 1, applicationName: "fourease-web-admin" });
  try {
    switch (command) {
      case "buat":
        await create(db);
        break;
      case "daftar":
        await list(db);
        break;
      case "reset-2fa":
        if (!email)
          throw new AdminInputError(
            "Tulis emailnya: reset-2fa email@contoh.com",
          );
        if (!(await resetTwoFactor(db, email)))
          throw new AdminInputError(`Akun ${email} tidak ditemukan.`);
        console.log(
          "2FA dimatikan dan semua sesi dikeluarkan. Login berikutnya wajib mengaktifkan 2FA lagi.",
        );
        break;
      case "reset-password": {
        if (!email)
          throw new AdminInputError(
            "Tulis emailnya: reset-password email@contoh.com",
          );
        const password = await askNewPassword();
        if (!(await resetPassword(db, email, password)))
          throw new AdminInputError(`Akun ${email} tidak ditemukan.`);
        console.log("Password diganti dan semua sesi dikeluarkan.");
        break;
      }
      case "nonaktifkan":
      case "aktifkan":
        if (!email)
          throw new AdminInputError(
            `Tulis emailnya: ${command} email@contoh.com`,
          );
        await setDisabled(db, email, command === "nonaktifkan");
        break;
      default:
        console.log(
          "Perintah: buat | daftar | reset-2fa <email> | reset-password <email> | nonaktifkan <email> | aktifkan <email>",
        );
        process.exitCode = command ? 1 : 0;
    }
  } finally {
    rl.close();
    await db.destroy();
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`GAGAL: ${message}`);
  if (!(error instanceof AdminInputError) && process.env.DEBUG)
    console.error(error);
  process.exit(1);
});
