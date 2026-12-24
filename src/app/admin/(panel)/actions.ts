"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  changePassword,
  logout,
  regenerateRecoveryCodes,
  revokeSessions,
  audit,
} from "@/auth/service";
import {
  clearSessionCookie,
  readSessionCookie,
  requestInfo,
  requireSession,
} from "@/server/auth/session";
import { AdminInputError } from "@/auth/service";
import { updateOwnName } from "@/auth/users";
import { getDb } from "@/server/db";
import { TAGS } from "@/server/public-content";

export type ActionState = { error?: string; success?: string };

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, 300) : "";
}

export async function logoutAction(): Promise<void> {
  const token = await readSessionCookie();
  if (token) await logout(getDb(), token, await requestInfo());
  await clearSessionCookie();
  redirect("/admin/login");
}

export async function regenerateCodesAction(): Promise<{ codes: string[] }> {
  const session = await requireSession({ allowPasswordChange: true });
  const { ip } = await requestInfo();
  const codes = await regenerateRecoveryCodes(getDb(), {
    userId: session.user.id,
    ip,
  });
  return { codes };
}

export async function changeNameAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireSession();
  try {
    const name = await updateOwnName(getDb(), {
      name: text(formData, "name"),
      actor: { userId: session.user.id, ip: (await requestInfo()).ip },
    });
    // Nama penulis ikut tampil di halaman artikel.
    updateTag(TAGS.articles);
    revalidatePath("/admin", "layout");
    return { success: `Nama sudah diubah menjadi ${name}.` };
  } catch (error) {
    if (error instanceof AdminInputError) return { error: error.message };
    throw error;
  }
}

export async function changePasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireSession({ allowPasswordChange: true });
  const newPassword = text(formData, "newPassword");
  if (newPassword !== text(formData, "confirmPassword")) {
    return { error: "Konfirmasi password baru tidak sama." };
  }
  const result = await changePassword(getDb(), {
    session,
    currentPassword: text(formData, "currentPassword"),
    newPassword,
    ip: (await requestInfo()).ip,
  });
  if (result.kind === "wrong_password")
    return { error: "Password sekarang salah." };
  if (result.kind === "weak") return { error: result.message };
  revalidatePath("/admin", "layout");
  return {
    success:
      "Password berhasil diganti. Perangkat lain yang sedang login sudah dikeluarkan.",
  };
}

export async function revokeOthersAction(): Promise<ActionState> {
  const session = await requireSession({ allowPasswordChange: true });
  const db = getDb();
  const count = await revokeSessions(db, session.user.id, session.tokenHash);
  await audit(db, {
    userId: session.user.id,
    action: "sessions.revoked",
    detail: { count },
    ip: (await requestInfo()).ip,
  });
  return {
    success:
      count > 0
        ? `${count} perangkat lain sudah dikeluarkan.`
        : "Tidak ada perangkat lain yang sedang login.",
  };
}
