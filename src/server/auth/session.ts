import "server-only";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { cache } from "react";
import { parseEncryptionKey } from "@/auth/crypto";
import {
  CHALLENGE_MS,
  validateSession,
  type ActiveSession,
  type RequestInfo,
} from "@/auth/service";
import { getDb } from "@/server/db";

// Di production cookie memakai awalan __Host-: hanya dikirim lewat HTTPS, hanya untuk
// domain ini persis (tanpa subdomain), dan path "/". Saat development (http://localhost)
// awalan itu tidak bisa dipakai, jadi namanya biasa.
const secure = process.env.NODE_ENV === "production";
const SESSION_COOKIE = secure ? "__Host-fourease_admin" : "fourease_admin";
const CHALLENGE_COOKIE = secure
  ? "__Host-fourease_admin_login"
  : "fourease_admin_login";

const baseCookie = {
  httpOnly: true,
  secure,
  sameSite: "strict" as const,
  path: "/",
};

export function encryptionKey(): Buffer {
  return parseEncryptionKey(process.env.ADMIN_ENCRYPTION_KEY);
}

/**
 * IP pengunjung. Caddy menambahkan IP asli di akhir X-Forwarded-For, jadi yang
 * dipakai entri terakhir (entri di depannya bisa dipalsukan pengirim).
 */
export async function requestInfo(): Promise<RequestInfo> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  const ip = forwarded?.split(",").at(-1)?.trim() || h.get("x-real-ip") || null;
  return { ip, userAgent: h.get("user-agent") };
}

// ---------- Cookie tantangan login (antara password dan kode 2FA) ----------

export async function setChallengeCookie(token: string): Promise<void> {
  (await cookies()).set(CHALLENGE_COOKIE, token, {
    ...baseCookie,
    maxAge: Math.floor(CHALLENGE_MS / 1000),
  });
}

export async function readChallengeCookie(): Promise<string | null> {
  // Tandai halaman sebagai dinamis sebelum logika login memakai jam (new Date()).
  await connection();
  return (await cookies()).get(CHALLENGE_COOKIE)?.value ?? null;
}

export async function clearChallengeCookie(): Promise<void> {
  (await cookies()).delete({ name: CHALLENGE_COOKIE, path: "/" });
}

// ---------- Cookie sesi ----------

export async function setSessionCookie(
  token: string,
  expiresAt: Date,
): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    ...baseCookie,
    expires: expiresAt,
  });
}

export async function readSessionCookie(): Promise<string | null> {
  await connection();
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/" });
}

/** Sesi yang sedang login, atau null. Dicek sekali per permintaan (layout + halaman). */
export const currentSession = cache(async (): Promise<ActiveSession | null> => {
  const token = await readSessionCookie();
  if (!token) return null;
  return validateSession(getDb(), token);
});

/**
 * Wajib dipanggil di setiap halaman DAN setiap server action admin.
 * Layout saja tidak cukup: server action bisa dipanggil langsung tanpa membuka halaman.
 */
export async function requireSession(
  options: { allowPasswordChange?: boolean } = {},
): Promise<ActiveSession> {
  const session = await currentSession();
  if (!session) redirect("/admin/login");
  // Akun dengan password sementara wajib menggantinya dulu sebelum memakai panel.
  if (session.user.mustChangePassword && !options.allowPasswordChange) {
    redirect("/admin/akun?wajib=1");
  }
  return session;
}

/** Hanya untuk peran admin (kelola pengguna, log, halaman legal). */
export async function requireAdminRole(): Promise<ActiveSession> {
  const session = await requireSession();
  if (session.user.role !== "admin") redirect("/admin");
  return session;
}
