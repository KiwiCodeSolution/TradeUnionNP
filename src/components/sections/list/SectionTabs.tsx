import { Link } from "@/navigation";
import type { Section } from "@/constants/news_sections";
import { listPath, type ListBasePath } from "@/utils/listParams";

interface Props {
  basePath: ListBasePath;
  sections: Section[];
  active: Section;
}

// Вкладки розділів — звичайні посилання: активна підсвічена, на hover — ефект.
export default function SectionTabs({ basePath, sections, active }: Props) {
  return (
    <nav
      aria-label="Розділи"
      className="w-full flex flex-col md:flex-row md:flex-wrap items-center justify-center mx-auto"
    >
      {sections.map(section => {
        const isActive = section.slug === active.slug;
        return (
          <Link
            href={listPath(basePath, section)}
            key={section.slug}
            aria-current={isActive ? "page" : undefined}
            className={`w-full md:w-fit text-center px-6 py-3 xl:px-10 xl:py-3 md:pt-0 md:pb-4 text-lg transition border-solid border-b-2 hover:text-red ${
              isActive
                ? "text-red border-red"
                : "text-bgBlack border-main border-opacity-20 hover:border-red/40"
            }`}
          >
            {section.name}
          </Link>
        );
      })}
    </nav>
  );
}
