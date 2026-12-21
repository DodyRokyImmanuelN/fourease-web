import { argon2, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Hash password dengan argon2id (bawaan Node 24.7+), disimpan dalam format PHC:
 * $argon2id$v=19$m=65536,t=3,p=1$<salt>$<hash>
 * Parameter mengikuti rekomendasi OWASP dengan memori 64 MiB.
 */
const PARAMS = { memory: 65_536, passes: 3, parallelism: 1, tagLength: 32 };

function derive(
  password: string,
  salt: Buffer,
  params: typeof PARAMS,
): Promise<Buffer> {
  if (typeof argon2 !== "function") {
    throw new Error("Butuh Node.js 24.7 atau lebih baru (crypto.argon2).");
  }
  return new Promise((resolve, reject) => {
    argon2(
      "argon2id",
      { message: password, nonce: salt, ...params },
      (error, key) => (error ? reject(error) : resolve(key)),
    );
  });
}

function b64(buffer: Buffer): string {
  return buffer.toString("base64").replace(/=+$/, "");
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await derive(password, salt, PARAMS);
  return `$argon2id$v=19$m=${PARAMS.memory},t=${PARAMS.passes},p=${PARAMS.parallelism}$${b64(salt)}$${b64(hash)}`;
}

const PHC =
  /^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$([A-Za-z0-9+/]+)\$([A-Za-z0-9+/]+)$/;

/** Cek password. needsRehash: hash dibuat dengan parameter lama, sebaiknya diperbarui. */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<{ ok: boolean; needsRehash: boolean }> {
  const match = PHC.exec(stored);
  if (!match) return { ok: false, needsRehash: false };
  const [, m, t, p, salt, hash] = match;
  const expected = Buffer.from(hash!, "base64");
  const params = {
    memory: Number(m),
    passes: Number(t),
    parallelism: Number(p),
    tagLength: expected.length,
  };
  const actual = await derive(password, Buffer.from(salt!, "base64"), params);
  const ok =
    actual.length === expected.length && timingSafeEqual(actual, expected);
  const needsRehash =
    params.memory !== PARAMS.memory ||
    params.passes !== PARAMS.passes ||
    params.parallelism !== PARAMS.parallelism ||
    params.tagLength !== PARAMS.tagLength;
  return { ok, needsRehash };
}

let dummy: Promise<string> | undefined;
/**
 * Dipakai saat email tidak terdaftar: tetap menghitung argon2 supaya waktu jawab
 * sama, sehingga penyerang tidak bisa menebak email mana yang terdaftar.
 */
export async function verifyDummy(password: string): Promise<void> {
  dummy ??= hashPassword(randomBytes(16).toString("hex"));
  await verifyPassword(password, await dummy);
}

const COMMON = [
  "password",
  "12345678",
  "qwerty",
  "fourease",
  "admin123",
  "iloveyou",
  "sayang",
  "bismillah",
];

/** Aturan password. Mengembalikan pesan kesalahan, atau null kalau boleh dipakai. */
export function passwordProblem(
  password: string,
  context: { email?: string; name?: string } = {},
): string | null {
  if (password.length < 12) return "Password minimal 12 karakter.";
  if (password.length > 200) return "Password maksimal 200 karakter.";
  if (/^(.)\1+$/.test(password))
    return "Password tidak boleh satu karakter diulang.";
  const lower = password.toLowerCase();
  if (COMMON.some((word) => lower.includes(word)))
    return "Password terlalu mudah ditebak.";
  const local = context.email?.split("@")[0]?.toLowerCase();
  if (local && local.length >= 4 && lower.includes(local))
    return "Password tidak boleh memuat email.";
  return null;
}
