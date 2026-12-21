import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/admin/auth-card";
import { Alert } from "@/components/admin/ui";
import { currentSession } from "@/server/auth/session";
import { LoginForm } from "./forms";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  if (await currentSession()) redirect("/admin");
  const { habis } = await searchParams;
  return (
    <AuthCard title="Masuk ke admin">
      {habis ? (
        <div className="mb-5">
          <Alert tone="info">
            Waktu login habis atau terlalu banyak kode salah. Silakan masuk
            lagi.
          </Alert>
        </div>
      ) : null}
      <LoginForm />
    </AuthCard>
  );
}
