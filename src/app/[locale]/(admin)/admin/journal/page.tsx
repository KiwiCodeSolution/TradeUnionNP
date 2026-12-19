import { getServerSession } from "next-auth";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import AdminBaseSection from "@/components/sections/admin/AdminBaseSection";
import JournalExportButton from "@/components/sections/admin/JournalExportButton";
import TitleAdmin from "@/components/sections/admin/TitleAdmin";
import { authConfig } from "@/configs/auth";
import { BaseURL } from "@/constants/BaseUrl";
import type { AuditPage } from "@/types/audit";
import { formatKyivTime, kyivDayBoundary } from "@/utils/kyivDay";

export const metadata = {
  title: "АдмінПанель | Журнал",
};

const PAGE_SIZE = 50;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const fieldClass =
  "px-3 h-10 border-b border-red outline-none rounded-sm focus-visible:ring-2 focus-visible:ring-red";
const buttonClass =
  "px-4 h-10 inline-flex items-center border border-red rounded text-red text-lg font-semibold hover:bg-red hover:text-white";

type SearchParams = Partial<Record<"from" | "to" | "user" | "page", string>>;

async function fetchAudit(query: URLSearchParams, token: string): Promise<AuditPage> {
  const res = await fetch(`${BaseURL}audit?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401) redirect("/signin");
  // роль могли зняти після входу — бек каже 403
  if (res.status === 403) notFound();
  if (!res.ok) throw new Error("Failed to fetch audit log");
  return res.json();
}

export default async function AdminJournalPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await getServerSession(authConfig);
  if (!session?.user) redirect("/signin");
  if (session.user.role !== "root") notFound();

  const from = DATE.test(searchParams.from ?? "") ? searchParams.from! : "";
  const to = DATE.test(searchParams.to ?? "") ? searchParams.to! : "";
  // параметр, вказаний двічі, приходить масивом
  const user = String(searchParams.user ?? "").trim().slice(0, 100);
  const page = Math.max(1, Math.trunc(Number(searchParams.page)) || 1);

  const filter = new URLSearchParams();
  if (from) filter.set("from", kyivDayBoundary(from, "start"));
  if (to) filter.set("to", kyivDayBoundary(to, "end"));
  if (user) filter.set("username", user);

  const query = new URLSearchParams(filter);
  query.set("page", String(page));
  query.set("limit", String(PAGE_SIZE));
  const data = await fetchAudit(query, session.user.token);

  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  const pageHref = (target: number) => ({
    pathname: "/uk/admin/journal",
    query: { ...(from && { from }), ...(to && { to }), ...(user && { user }), page: target },
  });

  return (
    <main className="flex flex-col flex-grow px-10 py-5">
      <TitleAdmin>Журнал дій</TitleAdmin>
      <AdminBaseSection styles="p-10">
        <div className="flex flex-col gap-y-6">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <form className="flex flex-wrap items-end gap-5" method="get">
              <label className="flex flex-col gap-y-1">
                <span className="font-semibold">Від</span>
                <input type="date" name="from" defaultValue={from} className={fieldClass} />
              </label>
              <label className="flex flex-col gap-y-1">
                <span className="font-semibold">До</span>
                <input type="date" name="to" defaultValue={to} className={fieldClass} />
              </label>
              <label className="flex flex-col gap-y-1">
                <span className="font-semibold">Користувач</span>
                <input name="user" defaultValue={user} maxLength={100} className={fieldClass} />
              </label>
              <button type="submit" className={buttonClass}>
                Показати
              </button>
              <Link href="/uk/admin/journal" className={buttonClass}>
                Скинути
              </Link>
            </form>
            <JournalExportButton query={filter.toString()} />
          </div>

          <p className="text-gray-500">
            Записів: {data.total}. Зберігаються 12 місяців. Час київський.
          </p>

          {data.items.length === 0 ? (
            <p className="text-lg">Записів за цими умовами немає.</p>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-red text-lg">
                  <th scope="col" className="py-2 pr-4">
                    Дата і час
                  </th>
                  <th scope="col" className="py-2 pr-4">
                    Користувач
                  </th>
                  <th scope="col" className="py-2 pr-4">
                    Дія
                  </th>
                  <th scope="col" className="py-2 pr-4">
                    Об’єкт
                  </th>
                  <th scope="col" className="py-2">
                    IP
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map(item => (
                  <tr key={item._id} className="border-b border-gray-200 align-top">
                    <td className="py-2 pr-4 whitespace-nowrap">
                      {formatKyivTime(item.createdAt)}
                    </td>
                    <td className="py-2 pr-4 break-all">{item.username}</td>
                    <td className="py-2 pr-4">{item.label}</td>
                    <td className="py-2 pr-4 break-words">{item.target}</td>
                    <td className="py-2">{item.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {pages > 1 && (
            <nav aria-label="Сторінки журналу" className="flex items-center gap-x-5">
              {page > 1 && (
                <Link href={pageHref(page - 1)} className={buttonClass}>
                  Новіші
                </Link>
              )}
              <span>
                Сторінка {page} з {pages}
              </span>
              {page < pages && (
                <Link href={pageHref(page + 1)} className={buttonClass}>
                  Старіші
                </Link>
              )}
            </nav>
          )}
        </div>
      </AdminBaseSection>
    </main>
  );
}
