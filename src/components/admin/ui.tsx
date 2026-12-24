"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  pendingText = "Memproses...",
  variant = "primary",
}: {
  children: React.ReactNode;
  pendingText?: string;
  variant?: "primary" | "secondary" | "danger";
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`button ${variant === "primary" ? "" : variant} w-full sm:w-auto`}
    >
      {pending ? pendingText : children}
    </button>
  );
}

export function Field({
  label,
  hint,
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-[14px] font-semibold">{label}</span>
      <input {...input} className="input" />
      {hint ? (
        <span className="text-muted mt-1 block text-[13px]">{hint}</span>
      ) : null}
    </label>
  );
}

export function Alert({
  tone = "error",
  children,
}: {
  tone?: "error" | "success" | "info";
  children: React.ReactNode;
}) {
  const styles = {
    error: "border-red-200 bg-red-50 text-red-800",
    success: "border-brand/30 bg-sage text-brand-dark",
    info: "border-line bg-sand text-ink",
  }[tone];
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`${styles} rounded-lg border px-4 py-3 text-[14px]`}
    >
      {children}
    </p>
  );
}
