import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import AdminBaseSection from "@/components/sections/admin/AdminBaseSection";
import TitleAdmin from "@/components/sections/admin/TitleAdmin";
import UsersManager from "@/components/sections/admin/UsersManager";
import { authConfig } from "@/configs/auth";
import { BaseURL } from "@/constants/BaseUrl";
import type { AdminUser } from "@/types/user";

export const metadata = {
  title: "АдмінПанель | Користувачі",
};

async function fetchUsers(token: string): Promise<AdminUser[]> {
  const res = await fetch(`${BaseURL}user`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401) redirect("/signin");
  // роль могли зняти після входу — бек каже 403
  if (res.status === 403) notFound();
  if (!res.ok) throw new Error("Failed to fetch users");
  return res.json();
}

export default async function AdminUsersPage() {
  const session = await getServerSession(authConfig);
  if (!session?.user) redirect("/signin");
  if (session.user.role !== "root") notFound();

  const users = await fetchUsers(session.user.token);

  return (
    <main className="flex flex-col flex-grow px-10 py-5">
      <TitleAdmin>Користувачі адмінки</TitleAdmin>
      <AdminBaseSection styles="p-10">
        <UsersManager initialUsers={users} />
      </AdminBaseSection>
    </main>
  );
}
