"use client";

import { useState, type MouseEvent, type ReactNode, type Ref } from "react";
import { paneHeight } from "./split-view-layout";

/**
 * Kolom edit di kiri dan pratinjau di kanan. Di layar kecil keduanya tampil
 * bergantian. Kolom yang disembunyikan tetap terpasang supaya isian tidak hilang.
 */
export function SplitView({
  label,
  edit,
  preview,
}: {
  label: string;
  edit: ReactNode;
  preview: ReactNode;
}) {
  const [showPreview, setShowPreview] = useState(true);
  const [view, setView] = useState<"tulis" | "pratinjau">("tulis");
  const tabs = [
    { value: "tulis", label: "Tulis" },
    { value: "pratinjau", label: "Pratinjau" },
  ] as const;

  return (
    <div>
      <div className="flex items-end justify-between gap-4 text-[14px] font-semibold">
        <span>{label}</span>
        <div className="border-line flex gap-1 rounded-lg border bg-white p-1 lg:hidden">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              aria-pressed={view === tab.value}
              className={`rounded-md px-3 py-1.5 ${view === tab.value ? "bg-brand text-white" : "hover:bg-sage"}`}
              onClick={() => setView(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="border-line hover:bg-sage hidden rounded-lg border bg-white px-3.5 py-2 lg:block"
          onClick={() => setShowPreview((value) => !value)}
        >
          {showPreview ? "Sembunyikan pratinjau" : "Tampilkan pratinjau"}
        </button>
      </div>
      <div className={`mt-2 grid gap-5 ${showPreview ? "lg:grid-cols-2" : ""}`}>
        <div
          className={`min-w-0 lg:block ${view === "tulis" ? "" : "hidden"}`}
          // Isian wajib yang kosong tidak boleh tersembunyi saat Simpan ditekan.
          onInvalidCapture={() => setView("tulis")}
        >
          {edit}
        </div>
        <div
          className={`min-w-0 ${view === "pratinjau" ? "" : "hidden"} ${showPreview ? "lg:block" : "lg:hidden"}`}
        >
          {preview}
        </div>
      </div>
    </div>
  );
}

/** Tautan dibuka di tab baru supaya isian yang belum disimpan tidak hilang. */
function openInNewTab(event: MouseEvent) {
  const link = (event.target as Element).closest("a");
  if (!link) return;
  event.preventDefault();
  window.open(link.href, "_blank", "noopener");
}

/** Kotak pratinjau dengan scroll sendiri. */
export function PreviewPane({
  note,
  ref,
  children,
}: {
  note?: string;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  return (
    <section
      aria-label="Pratinjau"
      className={`border-line flex flex-col overflow-hidden rounded-xl border bg-white ${paneHeight}`}
    >
      <p className="border-line bg-sand text-muted shrink-0 border-b px-5 py-3.5 text-[14px] font-semibold">
        Pratinjau{note ? ` · ${note}` : null}
      </p>
      <div
        ref={ref}
        onClickCapture={openInNewTab}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6 break-words"
      >
        {children}
      </div>
    </section>
  );
}

/** Bar Simpan yang selalu terlihat di bawah layar (kecuali di HP). */
export function SaveBar({ children }: { children: ReactNode }) {
  return (
    <div className="border-line bg-sand z-10 flex flex-wrap items-end gap-4 border-t py-4 sm:sticky sm:bottom-0">
      {children}
    </div>
  );
}
