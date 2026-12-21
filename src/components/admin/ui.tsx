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
  const styles = {
    primary: "bg-brand hover:bg-brand-dark text-white",
    secondary: "border-line hover:bg-sage border bg-white text-ink",
    danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
  }[variant];
  return (
    <button
      type="submit"
      disabled={pending}
      className={`${styles} w-full rounded-lg px-5 py-3 font-semibold transition-colors disabled:cursor-wait disabled:opacity-60 sm:w-auto`}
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
      <input
        {...input}
        className="border-line focus:border-brand focus:ring-brand/20 mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 outline-none focus:ring-4"
      />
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
