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
      className="button danger"
    >
      {pending ? "Memproses..." : children}
    </button>
  );
}
