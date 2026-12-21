import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getChallenge } from "@/auth/service";
import { AuthCard } from "@/components/admin/auth-card";
import { readChallengeCookie } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { VerifyForm } from "../forms";

export const metadata: Metadata = { title: "Verifikasi 2FA" };

export default async function VerifyPage() {
  const token = await readChallengeCookie();
  const challenge = token ? await getChallenge(getDb(), token) : null;
  if (!challenge || challenge.purpose !== "verify") {
    redirect("/admin/login?habis=1");
  }
  return (
    <AuthCard
      title="Verifikasi 2FA"
      description={
        <>
          Buka aplikasi authenticator di HP, lalu masukkan kode untuk{" "}
          <strong className="text-ink">{challenge.user.email}</strong>.
        </>
      }
    >
      <VerifyForm />
    </AuthCard>
  );
}
