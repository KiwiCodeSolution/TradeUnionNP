import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import AdminBaseSection from "@/components/sections/admin/AdminBaseSection";
import ChangePasswordForm from "@/components/sections/admin/ChangePasswordForm";
import TitleAdmin from "@/components/sections/admin/TitleAdmin";
import { authConfig } from "@/configs/auth";

export const metadata = {
  title: "АдмінПанель | Мій пароль",
};

export default async function AdminPasswordPage() {
  const session = await getServerSession(authConfig);
  if (!session?.user) redirect("/signin");

  return (
    <main className="flex flex-col flex-grow px-10 py-5">
      <TitleAdmin>Мій пароль</TitleAdmin>
      <AdminBaseSection styles="p-10">
        <ChangePasswordForm />
      </AdminBaseSection>
    </main>
  );
}
