"use client";

import { useActionState } from "react";
import { Alert, Field, SubmitButton } from "@/components/admin/ui";
import {
  changeNameAction,
  changePasswordAction,
  revokeOthersAction,
  type ActionState,
} from "../actions";

const initial: ActionState = {};

export function NameForm({ name }: { name: string }) {
  const [state, action] = useActionState(changeNameAction, initial);
  return (
    <form action={action} className="space-y-4">
      {state.error ? <Alert>{state.error}</Alert> : null}
      {state.success ? <Alert tone="success">{state.success}</Alert> : null}
      <Field
        label="Nama"
        name="name"
        key={name}
        defaultValue={name}
        autoComplete="name"
        minLength={2}
        maxLength={100}
        required
      />
      <SubmitButton pendingText="Menyimpan...">Simpan nama</SubmitButton>
    </form>
  );
}

export function ChangePasswordForm({ email }: { email: string }) {
  const [state, action] = useActionState(changePasswordAction, initial);
  return (
    <form action={action} className="space-y-4">
      {state.error ? <Alert>{state.error}</Alert> : null}
      {state.success ? <Alert tone="success">{state.success}</Alert> : null}
      {/* Membantu password manager tahu akun mana yang diganti. */}
      <input
        type="email"
        name="username"
        value={email}
        autoComplete="username"
        readOnly
        hidden
      />
      <Field
        label="Password sekarang"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        required
      />
      <Field
        label="Password baru"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        minLength={12}
        hint="Minimal 12 karakter. Paling mudah: beberapa kata acak, misalnya kuda-terbang-di-awan."
        required
      />
      <Field
        label="Ulangi password baru"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
      />
      <SubmitButton pendingText="Menyimpan...">Ganti password</SubmitButton>
    </form>
  );
}

export function RevokeOthersForm() {
  const [state, action] = useActionState(revokeOthersAction, initial);
  return (
    <form action={action} className="space-y-4">
      {state.success ? <Alert tone="success">{state.success}</Alert> : null}
      <SubmitButton variant="secondary" pendingText="Memproses...">
        Keluarkan perangkat lain
      </SubmitButton>
    </form>
  );
}
