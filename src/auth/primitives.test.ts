// @vitest-environment node
import { describe, expect, it } from "vitest";
import { decrypt, encrypt, parseEncryptionKey } from "./crypto";
import { hashPassword, passwordProblem, verifyPassword } from "./password";
import {
  generateRecoveryCodes,
  hashRecoveryCode,
  looksLikeRecoveryCode,
} from "./recovery";
import {
  base32Decode,
  base32Encode,
  otpauthUri,
  totpCode,
  verifyTotp,
} from "./totp";

describe("TOTP (RFC 6238)", () => {
  // Vektor uji resmi dari lampiran RFC 6238 (SHA-1, 8 digit).
  const secret = Buffer.from("12345678901234567890");
  it.each([
    [59, "94287082"],
    [1111111109, "07081804"],
    [1111111111, "14050471"],
    [1234567890, "89005924"],
    [2000000000, "69279037"],
  ])("waktu %i menghasilkan %s", (seconds, expected) => {
    expect(totpCode(secret, Math.floor(seconds / 30), 8)).toBe(expected);
  });

  it("base32 bolak-balik sama", () => {
    expect(base32Decode(base32Encode(secret))).toEqual(secret);
    expect(base32Encode(Buffer.from("foobar"))).toBe("MZXW6YTBOI");
  });

  it("menerima selisih ±30 detik dan menolak kode yang sudah dipakai", () => {
    const b32 = base32Encode(secret);
    const now = new Date(1_700_000_000_000);
    const step = Math.floor(now.getTime() / 30_000);
    const code = totpCode(secret, step);
    expect(verifyTotp(b32, code, { now })).toBe(step);
    expect(verifyTotp(b32, totpCode(secret, step - 1), { now })).toBe(step - 1);
    expect(verifyTotp(b32, totpCode(secret, step - 2), { now })).toBeNull();
    expect(verifyTotp(b32, code, { now, lastStep: step })).toBeNull();
    expect(verifyTotp(b32, "12345", { now })).toBeNull();
  });

  it("alamat otpauth berisi penerbit dan akun", () => {
    const uri = otpauthUri({
      issuer: "Fourease",
      account: "a@b.co",
      secret: "ABC",
    });
    expect(uri).toBe(
      "otpauth://totp/Fourease%3Aa%40b.co?secret=ABC&issuer=Fourease&algorithm=SHA1&digits=6&period=30",
    );
  });
});

describe("enkripsi rahasia", () => {
  const key = parseEncryptionKey("a".repeat(64));
  it("bisa dibuka dengan kunci yang sama, gagal dengan kunci lain atau data diubah", () => {
    const box = encrypt("RAHASIA2FA", key);
    expect(decrypt(box, key)).toBe("RAHASIA2FA");
    expect(() => decrypt(box, parseEncryptionKey("b".repeat(64)))).toThrow();
    const tampered = Buffer.from(box);
    tampered[tampered.length - 1]! ^= 1;
    expect(() => decrypt(tampered, key)).toThrow();
  });
  it("kunci yang salah format ditolak", () => {
    expect(() => parseEncryptionKey("pendek")).toThrow(/64 karakter/);
    expect(() => parseEncryptionKey(undefined)).toThrow();
  });
});

describe("password", () => {
  it("hash argon2id bisa dicek dan tidak sama untuk password yang sama", async () => {
    const a = await hashPassword("kuda-terbang-di-pekanbaru");
    const b = await hashPassword("kuda-terbang-di-pekanbaru");
    expect(a).toMatch(/^\$argon2id\$v=19\$m=65536,t=3,p=1\$/);
    expect(a).not.toBe(b);
    expect(await verifyPassword("kuda-terbang-di-pekanbaru", a)).toEqual({
      ok: true,
      needsRehash: false,
    });
    expect((await verifyPassword("salah-password-ya", a)).ok).toBe(false);
    expect((await verifyPassword("apa saja", "bukan-hash")).ok).toBe(false);
  });

  it("aturan password", () => {
    expect(passwordProblem("pendek")).toMatch(/minimal 12/);
    expect(passwordProblem("aaaaaaaaaaaaaaa")).toMatch(/diulang/);
    expect(passwordProblem("Password12345!")).toMatch(/mudah ditebak/);
    expect(
      passwordProblem("kurohito-tahun-ini", { email: "kurohito@x.id" }),
    ).toMatch(/email/);
    expect(passwordProblem("kuda-terbang-di-pekanbaru")).toBeNull();
  });
});

describe("kode cadangan", () => {
  it("10 kode unik dengan format xxxx-xxxx-xxxx", () => {
    const codes = generateRecoveryCodes();
    expect(new Set(codes).size).toBe(10);
    for (const code of codes)
      expect(code).toMatch(/^[a-z2-9]{4}-[a-z2-9]{4}-[a-z2-9]{4}$/);
  });
  it("huruf besar, spasi, dan tanda hubung tidak berpengaruh", () => {
    const [code] = generateRecoveryCodes(1);
    expect(hashRecoveryCode(code!.toUpperCase().replace(/-/g, " "))).toEqual(
      hashRecoveryCode(code!),
    );
    expect(looksLikeRecoveryCode(code!)).toBe(true);
    expect(looksLikeRecoveryCode("123456")).toBe(false);
  });
});
