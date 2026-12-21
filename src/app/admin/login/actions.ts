"use server";

import { redirect } from "next/navigation";
import { confirmTotpSetup, login, verifyLogin } from "@/auth/service";
import {
  clearChallengeCookie,
  encryptionKey,
  readChallengeCookie,
  requestInfo,
  setChallengeCookie,
  setSessionCookie,
} from "@/server/auth/session";
import { getDb } from "@/server/db";

export type FormState = { error?: string };

function text(formData: FormData, name: string, max = 300): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
}

export async function loginAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = text(formData, "email").trim();
  const password = text(formData, "password");
  if (!email || !password) return { error: "Isi email dan password." };

  const result = await login(getDb(), {
    email,
    password,
    ...(await requestInfo()),
  });
  if (result.kind === "rate_limited") {
    return {
      error: "Terlalu banyak percobaan gagal. Tunggu 15 menit, lalu coba lagi.",
    };
  }
  if (result.kind === "invalid") return { error: "Email atau password salah." };

  await setChallengeCookie(result.token);
  redirect(
    result.purpose === "verify"
      ? "/admin/login/verifikasi"
      : "/admin/login/aktifkan-2fa",
  );
}

export async function verifyAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const token = await readChallengeCookie();
  if (!token) redirect("/admin/login?habis=1");
  const code = text(formData, "code", 40);
  if (!code.trim()) return { error: "Masukkan kode." };

  const result = await verifyLogin(getDb(), {
    token,
    code,
    key: encryptionKey(),
    ...(await requestInfo()),
  });
  if (result.kind === "invalid") {
    return { error: `Kode salah. Sisa ${result.remaining} kali percobaan.` };
  }
  await clearChallengeCookie();
  if (result.kind === "expired") redirect("/admin/login?habis=1");
  await setSessionCookie(result.token, result.expiresAt);
  redirect("/admin");
}

export async function confirmSetupAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const token = await readChallengeCookie();
  if (!token) redirect("/admin/login?habis=1");
  const code = text(formData, "code", 20).replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return { error: "Kode terdiri dari 6 angka." };

  const result = await confirmTotpSetup(getDb(), {
    token,
    code,
    key: encryptionKey(),
    ...(await requestInfo()),
  });
  if (result.kind === "invalid") {
    return {
      error: `Kode belum cocok. Pastikan jam HP otomatis, lalu coba kode terbaru. Sisa ${result.remaining} kali percobaan.`,
    };
  }
  await clearChallengeCookie();
  if (result.kind === "expired") redirect("/admin/login?habis=1");
  await setSessionCookie(result.token, result.expiresAt);
  redirect("/admin/kode-cadangan?baru=1");
}
