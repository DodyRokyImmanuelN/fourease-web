"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Halaman tulis memakai layar penuh tanpa menu. Ditentukan dari alamat, bukan
 * dari isi halaman, karena Next.js menyimpan halaman sebelumnya (tersembunyi)
 * di dokumen yang sama.
 */
export function PanelFrame({ children }: { children: ReactNode }) {
  const writing = /^\/admin\/(artikel|portofolio)\/[^/]+$/.test(usePathname());
  return <div className={writing ? "panel writing" : "panel"}>{children}</div>;
}
