"use client";

import { useFormStatus } from "react-dom";

/** Tombol hapus dengan konfirmasi. Dipakai di dalam <form action={...}>. */
export function ConfirmButton({
  message,
  children,
}: {
  message: string;
  children: React.ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
      className="rounded-lg border border-red-200 bg-white px-4 py-2 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
    >
      {pending ? "Memproses..." : children}
    </button>
  );
}
