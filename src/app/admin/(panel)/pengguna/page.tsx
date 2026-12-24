import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/page-title";
import { listUsers } from "@/auth/users";
import { requireAdminRole } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { CreateUserForm, UserCard } from "./forms";

export const metadata: Metadata = { title: "Pengguna" };

export default async function UsersPage() {
  const session = await requireAdminRole();
  const users = await listUsers(getDb());
  return (
    <div className="max-w-[860px] space-y-8">
      <PageTitle
        title="Pengguna"
        back={{ href: "/admin/lainnya", label: "Lainnya" }}
        description="Daftar pengguna dan hak akses."
      />
      <CreateUserForm />
      <ul className="space-y-4">
        {users.map((user) => (
          <UserCard
            key={user.id}
            user={user}
            self={user.id === session.user.id}
          />
        ))}
      </ul>
    </div>
  );
}
