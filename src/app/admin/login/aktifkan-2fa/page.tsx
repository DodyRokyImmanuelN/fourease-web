import type { Metadata } from "next";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { startTotpSetup } from "@/auth/service";
import { AuthCard } from "@/components/admin/auth-card";
import { encryptionKey, readChallengeCookie } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { SetupForm } from "../forms";

export const metadata: Metadata = { title: "Aktifkan 2FA" };

export default async function SetupPage() {
  const token = await readChallengeCookie();
  const setup = token
    ? await startTotpSetup(getDb(), { token, key: encryptionKey() })
    : null;
  if (!setup) redirect("/admin/login?habis=1");

  const qr = await QRCode.toString(setup.uri, {
    type: "svg",
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#1a1f1c", light: "#ffffff" },
  });
  const grouped = setup.secret.match(/.{1,4}/g)?.join(" ") ?? setup.secret;

  return (
    <AuthCard
      title="Aktifkan 2FA"
      description="Login admin wajib memakai kode dari HP. Cukup sekali di awal."
    >
      <ol className="space-y-6 text-[15px]">
        <li>
          <p className="font-semibold">
            1. Pasang aplikasi authenticator di HP
          </p>
          <p className="text-muted mt-1">
            Misalnya Google Authenticator, Microsoft Authenticator, atau 2FAS.
          </p>
        </li>
        <li>
          <p className="font-semibold">2. Pindai kode QR ini</p>
          <div
            className="border-line mx-auto mt-3 w-48 rounded-xl border p-2"
            // SVG dibuat oleh pustaka qrcode di server, bukan dari input pengguna.
            dangerouslySetInnerHTML={{ __html: qr }}
          />
          <p className="text-muted mt-3 text-[13px]">
            Tidak bisa memindai? Pilih &ldquo;masukkan kunci&rdquo; di aplikasi,
            lalu ketik:
          </p>
          <code className="bg-sage mt-1.5 block rounded-lg px-3 py-2 text-center font-mono text-[15px] tracking-wider break-all">
            {grouped}
          </code>
        </li>
        <li>
          <p className="mb-3 font-semibold">
            3. Masukkan kode 6 angka yang muncul
          </p>
          <SetupForm />
        </li>
      </ol>
    </AuthCard>
  );
}
