"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { regenerateCodesAction } from "../actions";

export function RecoveryCodes({ hasCodes }: { hasCodes: boolean }) {
  const [codes, setCodes] = useState<string[] | null>(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  function generate() {
    if (
      hasCodes &&
      !window.confirm(
        "Kode cadangan lama akan langsung tidak berlaku. Lanjutkan?",
      )
    ) {
      return;
    }
    startTransition(async () => {
      const result = await regenerateCodesAction();
      setCodes(result.codes);
      setSaved(false);
    });
  }

  const asText = codes
    ? `Kode cadangan admin Fourease\nSetiap kode hanya bisa dipakai sekali.\n\n${codes.join("\n")}\n`
    : "";

  if (!codes) {
    return (
      <button
        type="button"
        onClick={generate}
        disabled={pending}
        className="bg-brand hover:bg-brand-dark rounded-lg px-5 py-3 font-semibold text-white transition-colors disabled:opacity-60"
      >
        {pending
          ? "Membuat..."
          : hasCodes
            ? "Buat ulang kode cadangan"
            : "Buat kode cadangan"}
      </button>
    );
  }

  return (
    <div className="space-y-5">
      <ul className="bg-sage grid grid-cols-2 gap-x-6 gap-y-2 rounded-xl p-5 font-mono text-[16px] tracking-wide">
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(asText);
            setCopied(true);
          }}
          className="border-line hover:bg-sage rounded-lg border bg-white px-4 py-2 font-medium"
        >
          {copied ? "Tersalin" : "Salin semua"}
        </button>
        <a
          href={`data:text/plain;charset=utf-8,${encodeURIComponent(asText)}`}
          download="kode-cadangan-fourease.txt"
          className="border-line hover:bg-sage rounded-lg border bg-white px-4 py-2 font-medium"
        >
          Unduh .txt
        </a>
      </div>
      <label className="flex items-start gap-3 text-[15px]">
        <input
          type="checkbox"
          checked={saved}
          onChange={(event) => setSaved(event.target.checked)}
          className="accent-brand mt-1 size-4"
        />
        Saya sudah menyimpan kode ini di tempat aman (misalnya password
        manager).
      </label>
      {saved ? (
        <Link
          href="/admin"
          className="bg-brand hover:bg-brand-dark inline-block rounded-lg px-5 py-3 font-semibold text-white"
        >
          Lanjut ke dashboard
        </Link>
      ) : null}
    </div>
  );
}
