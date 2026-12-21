"use client";

import { useActionState } from "react";
import { Alert, Field, SubmitButton } from "@/components/admin/ui";
import {
  confirmSetupAction,
  loginAction,
  verifyAction,
  type FormState,
} from "./actions";

const initial: FormState = {};

export function LoginForm() {
  const [state, action] = useActionState(loginAction, initial);
  return (
    <form action={action} className="space-y-5">
      {state.error ? <Alert>{state.error}</Alert> : null}
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        required
        autoFocus
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <SubmitButton pendingText="Memeriksa...">Masuk</SubmitButton>
    </form>
  );
}

export function VerifyForm() {
  const [state, action] = useActionState(verifyAction, initial);
  return (
    <form action={action} className="space-y-5">
      {state.error ? <Alert>{state.error}</Alert> : null}
      <Field
        label="Kode 2FA"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="123456"
        required
        autoFocus
        hint="6 angka dari aplikasi authenticator. Kalau HP tidak ada, masukkan salah satu kode cadangan."
      />
      <SubmitButton pendingText="Memeriksa...">Lanjut</SubmitButton>
    </form>
  );
}

export function SetupForm() {
  const [state, action] = useActionState(confirmSetupAction, initial);
  return (
    <form action={action} className="space-y-5">
      {state.error ? <Alert>{state.error}</Alert> : null}
      <Field
        label="Kode dari aplikasi"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="123456"
        maxLength={7}
        required
      />
      <SubmitButton pendingText="Mengaktifkan...">Aktifkan 2FA</SubmitButton>
    </form>
  );
}
