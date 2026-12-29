import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import AdminBaseSection from "@/components/sections/admin/AdminBaseSection";
import CspClearButton from "@/components/sections/admin/CspClearButton";
import TitleAdmin from "@/components/sections/admin/TitleAdmin";
import { authConfig } from "@/configs/auth";
import { BaseURL } from "@/constants/BaseUrl";
import type { CspReportList } from "@/types/csp";
import { formatKyivTime } from "@/utils/kyivDay";

export const metadata = {
  title: "АдмінПанель | CSP-звіти",
};

async function fetchReports(token: string): Promise<CspReportList> {
  const res = await fetch(`${BaseURL}csp-report`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401) redirect("/signin");
  if (res.status === 403) notFound();
  if (!res.ok) throw new Error("Failed to fetch CSP reports");
  return res.json();
}

export default async function AdminCspReportsPage() {
  const session = await getServerSession(authConfig);
  if (!session?.user) redirect("/signin");
  if (session.user.role !== "root") notFound();

  const { groups, limitReached } = await fetchReports(session.user.token);

  return (
    <main className="flex flex-col flex-grow px-10 py-5">
      <TitleAdmin>CSP-звіти</TitleAdmin>
      <AdminBaseSection styles="p-10">
        <div className="flex flex-col gap-y-6">
          <section aria-label="Про цей розділ" className="flex flex-col gap-y-2 max-w-3xl">
            <p>
              Тут видно, звідки сторінки сайту намагаються щось завантажити або куди передають дані
              поза списком дозволених адрес. Так можна помітити чужий скрипт, якщо він з’явиться на
              сайті.
            </p>
            <p>
              Нічого не блокується: сайт працює як завжди, а записи лише накопичуються. Адреси
              Google зазвичай належать аналітиці. Незнайому адресу покажіть розробникам.
            </p>
            <p>
              Розділ бачить лише Root. Список краще не очищувати: за накопиченими даними вирішують,
              що дозволити перед увімкненням блокування. Відновити їх після очищення не можна.
            </p>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-5">
            <p className="text-gray-500">
              Груп: {groups.length}. Зберігаються 30 днів з останнього порушення. Час київський.
            </p>
            <CspClearButton disabled={groups.length === 0} />
          </div>

          {limitReached && (
            <p role="status" className="px-4 py-2 border border-red rounded text-red font-semibold">
              Ліміт досягнуто: нові види порушень не записуються, частина звітів сюди не потрапила.
              Лічильники вже відомих ростуть. Щоб приймати нові, очистіть список.
            </p>
          )}

          {groups.length === 0 ? (
            <p className="text-lg">Записів поки немає.</p>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-red text-lg">
                  <th scope="col" className="py-2 pr-4">
                    Директива
                  </th>
                  <th scope="col" className="py-2 pr-4">
                    Джерело поза списком
                  </th>
                  <th scope="col" className="py-2 pr-4">
                    Кількість
                  </th>
                  <th scope="col" className="py-2 pr-4">
                    Востаннє
                  </th>
                  <th scope="col" className="py-2">
                    Приклад сторінки
                  </th>
                </tr>
              </thead>
              <tbody>
                {groups.map(group => (
                  <tr
                    key={`${group.directive} ${group.blocked}`}
                    className="border-b border-gray-200 align-top"
                  >
                    <td className="py-2 pr-4 whitespace-nowrap">{group.directive}</td>
                    <td className="py-2 pr-4 break-all">{group.blocked}</td>
                    <td className="py-2 pr-4">{group.count}</td>
                    <td className="py-2 pr-4 whitespace-nowrap">
                      {formatKyivTime(group.lastSeen)}
                    </td>
                    <td className="py-2 break-all">{group.page}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </AdminBaseSection>
    </main>
  );
}
