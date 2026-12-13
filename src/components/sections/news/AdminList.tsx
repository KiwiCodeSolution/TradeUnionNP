"use client";
import BaseSection from "@/components/BaseSection";
import { Arrow } from "@/components/icons/IconsComponents";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { startTransition, useEffect, useMemo, useState } from "react";
import ReactPaginate from "react-paginate";
import type { News } from "@/types/news";
import NewsItem from "./NewsItem";

const ITEMS_PER_PAGE = 3;

interface Props {
  items: News[];
  onToggleArchive: (slug: string, status: string) => void;
  isArchive: boolean;
  onDelete: (id: string) => void;
  part: "news" | "photo";
}

// Список новин і фотозвітів в адмінці (усі статуси, пагінація на клієнті; адреса ?page=&archive=).
// Публічні списки — серверні, див. components/sections/list.
const AdminList = ({ items, onToggleArchive, isArchive, onDelete, part }: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const currentPageFromURL = parseInt(searchParams.get("page")) || 1;
  const [currentPage, setCurrentPage] = useState(currentPageFromURL);

  const adminPath = `/uk/admin/${part === "news" ? "news" : "photo-report"}`;
  const adminUrl = (page: number) =>
    `${adminPath}?page=${page}&archive=${isArchive ? "true" : "false"}`;

  // синхронізація сторінки з URL
  useEffect(() => {
    setCurrentPage(parseInt(searchParams.get("page")) || 1);
  }, [searchParams]);

  // без ?page= — ставимо першу
  useEffect(() => {
    if (!searchParams.get("page")) {
      startTransition(() => router.replace(adminUrl(1), { scroll: false }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, pathname, part, isArchive, router]);

  const pageCount = Math.ceil(items.length / ITEMS_PER_PAGE);
  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return items.slice(start, start + ITEMS_PER_PAGE);
  }, [items, currentPage]);

  const handlePageClick = (event: { selected: number }) => {
    const selectedPage = event.selected + 1;
    setCurrentPage(selectedPage);
    startTransition(() => router.replace(adminUrl(selectedPage), { scroll: false }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <BaseSection style="h-[90%]">
      <div className="h-full w-full overflow-auto">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-y-6 pb-10 xl:pb-14">
          {currentItems.map(item => (
            <NewsItem
              item={item}
              key={item._id}
              section="admin"
              onToggleArchive={onToggleArchive}
              onDelete={onDelete}
              part={part}
            />
          ))}
        </div>
        <div className="flex mx-auto relative">
          <ReactPaginate
            breakLabel="..."
            nextLabel={
              <div className="pagination-page">
                <Arrow className="" />
              </div>
            }
            onPageChange={handlePageClick}
            pageRangeDisplayed={5}
            pageCount={pageCount}
            forcePage={currentPage - 1}
            previousLabel={
              <div className="pagination-page">
                <Arrow className="rotate-180" />
              </div>
            }
            renderOnZeroPageCount={null}
            containerClassName="pagination-container pagination-container_admin"
            pageClassName="pagination-page"
            pageLinkClassName="pagination-link"
            activeClassName="pagination-active"
            previousClassName="pagination-previous"
            nextClassName="pagination-next"
          />
        </div>
      </div>
    </BaseSection>
  );
};

export default AdminList;
