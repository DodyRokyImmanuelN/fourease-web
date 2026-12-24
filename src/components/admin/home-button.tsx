"use client";

import { useTransition } from "react";
import { setHomeAction } from "@/app/admin/(panel)/content-actions";
import { Icon } from "./icons";
import { toast } from "./toast";

/** Pilih satu proyek yang tampil di beranda website. */
export function HomeButton({ id, active }: { id: string; active: boolean }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      className="home-button"
      aria-pressed={active}
      disabled={pending}
      onClick={() => {
        if (active)
          return toast("Pilih proyek lain untuk menggantikannya di beranda");
        startTransition(async () => {
          const result = await setHomeAction(id);
          toast(result.ok ? "Sekarang tampil di beranda" : result.error);
        });
      }}
    >
      <Icon name="home" />
      {active ? "Tampil di beranda" : "Tampilkan di beranda"}
    </button>
  );
}
