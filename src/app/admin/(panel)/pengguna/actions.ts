"use server";

import { revalidatePath } from "next/cache";
import { AdminInputError } from "@/auth/service";
import {
  createUserByAdmin,
  resetUserPassword,
  resetUserTwoFactor,
  setUserDisabled,
  updateUserRole,
} from "@/auth/users";
import { requestInfo, requireAdminRole } from "@/server/auth/session";
import { getDb } from "@/server/db";

export type UserActionState = {
  error?: string;
  success?: string;
  /** Password sementara: ditampilkan sekali, lalu hilang. */
  password?: string;
  email?: string;
};

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, 300) : "";
}

async function actor() {
  const session = await requireAdminRole();
  return { userId: session.user.id, ip: (await requestInfo()).ip };
}

async function run(
  task: () => Promise<UserActionState>,
): Promise<UserActionState> {
  try {
    const result = await task();
    revalidatePath("/admin/pengguna");
    return result;
  } catch (error) {
    if (error instanceof AdminInputError) return { error: error.message };
    throw error;
  }
}

export async function createUserAction(
  _prev: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const who = await actor();
  return run(async () => {
    const email = text(formData, "email");
    const { password } = await createUserByAdmin(getDb(), {
      email,
      name: text(formData, "name"),
      role: text(formData, "role") === "admin" ? "admin" : "editor",
      actor: who,
    });
    return {
      success: "Akun dibuat.",
      password,
      email: email.trim().toLowerCase(),
    };
  });
}

export async function userAction(
  _prev: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const who = await actor();
  const id = text(formData, "id");
  const db = getDb();
  return run(async () => {
    switch (text(formData, "intent")) {
      case "role": {
        const role = text(formData, "role") === "admin" ? "admin" : "editor";
        await updateUserRole(db, { id, role, actor: who });
        return { success: "Peran diubah." };
      }
      case "disable":
        await setUserDisabled(db, { id, disabled: true, actor: who });
        return { success: "Akun dinonaktifkan dan sudah dikeluarkan." };
      case "enable":
        await setUserDisabled(db, { id, disabled: false, actor: who });
        return { success: "Akun diaktifkan." };
      case "reset-password": {
        const password = await resetUserPassword(db, { id, actor: who });
        return { success: "Password direset.", password };
      }
      case "reset-2fa":
        await resetUserTwoFactor(db, { id, actor: who });
        return {
          success: "2FA direset. Login berikutnya wajib mengaktifkan 2FA lagi.",
        };
      default:
        return { error: "Aksi tidak dikenal." };
    }
  });
}
