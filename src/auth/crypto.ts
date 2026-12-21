import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

/** Token acak untuk cookie (sesi, tantangan login). 32 byte = 256 bit. */
export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function sha256(value: string | Buffer): Buffer {
  return createHash("sha256").update(value).digest();
}

export function safeEqual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Kunci enkripsi dari env: 64 karakter hex (32 byte). Buat dengan: openssl rand -hex 32 */
export function parseEncryptionKey(hex: string | undefined): Buffer {
  if (!hex || !/^[0-9a-f]{64}$/i.test(hex)) {
    throw new Error(
      "ADMIN_ENCRYPTION_KEY harus 64 karakter hex. Buat dengan: openssl rand -hex 32",
    );
  }
  return Buffer.from(hex, "hex");
}

const IV_BYTES = 12;
const TAG_BYTES = 16;

/** Enkripsi AES-256-GCM. Hasil: iv (12) + tag (16) + isi terenkripsi. */
export function encrypt(plain: string, key: Buffer): Buffer {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]);
}

export function decrypt(data: Buffer, key: Buffer): string {
  const iv = data.subarray(0, IV_BYTES);
  const tag = data.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
  const body = data.subarray(IV_BYTES + TAG_BYTES);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(body), decipher.final()]).toString(
    "utf8",
  );
}
