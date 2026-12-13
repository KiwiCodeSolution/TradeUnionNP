import { Arrow } from "@/components/icons/IconsComponents";
import { Link } from "@/navigation";
import type { Section } from "@/constants/news_sections";
import { listPath, type ListBasePath } from "@/utils/listParams";

interface Props {
  basePath: ListBasePath;
  section: Section;
  page: number;
  pageCount: number;
}

// Поточна сторінка ±2, перша й остання; між ними «…»
function visiblePages(page: number, pageCount: number): (number | "gap")[] {
  const wanted = new Set([1, pageCount]);
  for (let p = page - 2; p <= page + 2; p++) if (p >= 1 && p <= pageCount) wanted.add(p);

  const result: (number | "gap")[] = [];
  let previous = 0;
  for (const p of [...wanted].sort((a, b) => a - b)) {
    if (p - previous > 1) result.push("gap");
    result.push(p);
    previous = p;
  }
  return result;
}

// Пагінація звичайними посиланнями (?section=&page=): працює без JS, адреси можна ділитися.
export default function Pagination({ basePath, section, page, pageCount }: Props) {
  if (pageCount <= 1) return null;
  const href = (target: number) => listPath(basePath, section, target);

  return (
    <nav aria-label="Сторінки" className="flex mx-auto">
      <ul className="pagination-container">
        {page > 1 && (
          <li className="pagination-page">
            <Link href={href(page - 1)} className="pagination-link" aria-label="Попередня сторінка">
              <Arrow className="rotate-180" />
            </Link>
          </li>
        )}
        {visiblePages(page, pageCount).map((item, index) =>
          item === "gap" ? (
            <li key={`gap-${index}`} className="pagination-gap" aria-hidden>
              ...
            </li>
          ) : (
            <li
              key={item}
              className={`pagination-page ${item === page ? "pagination-active" : ""}`}
            >
              <Link
                href={href(item)}
                className="pagination-link"
                aria-current={item === page ? "page" : undefined}
              >
                {item}
              </Link>
            </li>
          )
        )}
        {page < pageCount && (
          <li className="pagination-page">
            <Link href={href(page + 1)} className="pagination-link" aria-label="Наступна сторінка">
              <Arrow className="" />
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
