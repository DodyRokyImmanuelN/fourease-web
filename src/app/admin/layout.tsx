import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./admin.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin Fourease" },
  robots: { index: false, follow: false },
};

/**
 * Semua halaman admin membaca cookie sesi, jadi selalu dirender saat diminta
 * (tidak pernah disimpan sebagai halaman statis) dan dibungkus Suspense.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="admin min-h-screen">
      <Suspense
        fallback={
          <p className="text-muted p-10 text-center text-[15px]">Memuat...</p>
        }
      >
        {children}
      </Suspense>
    </div>
  );
}
