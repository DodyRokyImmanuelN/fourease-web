"use client";

import { useActionState } from "react";
import { inputClass } from "@/components/admin/page-title";
import { Alert, SubmitButton } from "@/components/admin/ui";
import type { UserRow } from "@/auth/users";
import { createUserAction, userAction, type UserActionState } from "./actions";

function PasswordNotice({ state }: { state: UserActionState }) {
  if (!state.password) return null;
  return (
    <div className="border-brand/30 bg-sage rounded-xl border p-4 text-[14px]">
      <p className="font-semibold">Password sementara (hanya tampil sekali):</p>
      <p className="mt-2 font-mono text-[18px] tracking-wide">
        {state.password}
      </p>
      <p className="text-muted mt-2">
        Berikan lewat jalur pribadi (bukan grup). Saat login, pemilik akun wajib
        mengaktifkan 2FA di HP-nya sendiri, lalu mengganti password ini.
      </p>
    </div>
  );
}

export function CreateUserForm() {
  const [state, action] = useActionState<UserActionState, FormData>(
    createUserAction,
    {},
  );
  return (
    <form
      action={action}
      className="border-line space-y-4 rounded-2xl border bg-white p-6"
    >
      <h2 className="text-[17px] font-bold">Buat akun</h2>
      {state.error ? <Alert>{state.error}</Alert> : null}
      {state.success ? (
        <Alert tone="success">
          {state.success} {state.email}
        </Alert>
      ) : null}
      <PasswordNotice state={state} />
      <div className="grid gap-4 sm:grid-cols-[1.3fr_1fr_auto]">
        <label className="block">
          <span className="text-[14px] font-semibold">Email</span>
          <input name="email" type="email" required className={inputClass} />
        </label>
        <label className="block">
          <span className="text-[14px] font-semibold">Nama</span>
          <input name="name" required maxLength={100} className={inputClass} />
        </label>
        <label className="block">
          <span className="text-[14px] font-semibold">Peran</span>
          <select name="role" defaultValue="editor" className={inputClass}>
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>
        </label>
      </div>
      <p className="text-muted text-[13px]">
        Editor: portofolio, artikel, FAQ, dan media. Admin: semua itu, ditambah
        halaman legal, pengguna, dan log.
      </p>
      <SubmitButton pendingText="Membuat...">Buat akun</SubmitButton>
    </form>
  );
}

export function UserCard({ user, self }: { user: UserRow; self: boolean }) {
  const [state, action] = useActionState<UserActionState, FormData>(
    userAction,
    {},
  );
  const last = user.lastLoginAt
    ? new Intl.DateTimeFormat("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Jakarta",
      }).format(user.lastLoginAt)
    : "belum pernah";
  const button =
    "border-line hover:bg-sage rounded-lg border bg-white px-3 py-1.5 text-[13px] font-semibold";
  return (
    <li className="border-line rounded-2xl border bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-bold">
            {user.name}{" "}
            {self ? (
              <span className="text-muted font-normal">(kamu)</span>
            ) : null}
          </p>
          <p className="text-muted text-[14px]">{user.email}</p>
          <p className="text-muted mt-1 text-[13px]">
            {user.role === "admin" ? "Admin" : "Editor"} ·{" "}
            {user.twoFactor ? "2FA aktif" : "2FA belum aktif"} · login terakhir{" "}
            {last}
            {user.mustChangePassword ? " · password sementara" : ""}
          </p>
        </div>
        {user.disabled ? (
          <span className="rounded-md bg-red-50 px-2 py-0.5 text-[12px] font-semibold text-red-700">
            Nonaktif
          </span>
        ) : null}
      </div>
      {!self ? (
        <div className="mt-4 space-y-3">
          {state.error ? <Alert>{state.error}</Alert> : null}
          {state.success ? <Alert tone="success">{state.success}</Alert> : null}
          <PasswordNotice state={state} />
          <div className="flex flex-wrap gap-2">
            <form action={action} className="flex gap-2">
              <input type="hidden" name="id" value={user.id} />
              <input type="hidden" name="intent" value="role" />
              <select
                name="role"
                defaultValue={user.role}
                aria-label="Peran"
                className="border-line rounded-lg border px-2 py-1.5 text-[13px]"
              >
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
              <button type="submit" className={button}>
                Ubah peran
              </button>
            </form>
            {[
              user.disabled
                ? { intent: "enable", label: "Aktifkan", confirm: null }
                : {
                    intent: "disable",
                    label: "Nonaktifkan",
                    confirm: `Nonaktifkan ${user.email}? Akun langsung dikeluarkan.`,
                  },
              {
                intent: "reset-password",
                label: "Reset password",
                confirm: `Buat password sementara baru untuk ${user.email}?`,
              },
              {
                intent: "reset-2fa",
                label: "Reset 2FA",
                confirm: `Matikan 2FA ${user.email}? Pakai ini kalau HP-nya hilang.`,
              },
            ].map((item) => (
              <form key={item.intent} action={action}>
                <input type="hidden" name="id" value={user.id} />
                <input type="hidden" name="intent" value={item.intent} />
                <button
                  type="submit"
                  className={button}
                  onClick={(event) => {
                    if (item.confirm && !window.confirm(item.confirm))
                      event.preventDefault();
                  }}
                >
                  {item.label}
                </button>
              </form>
            ))}
          </div>
        </div>
      ) : null}
    </li>
  );
}
