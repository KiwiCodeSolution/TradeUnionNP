import { ALL_SECTION, sectionBySlug, type Section } from "@/constants/news_sections";

export type ListBasePath = "/novyny" | "/foto";

export interface ListParams {
  section: Section;
  page: number;
}

type RawParams = { [key: string]: string | string[] | undefined } | undefined;

// ?section=&page= зі сторінки. Усе незрозуміле (невідомий розділ, page=abc, page=0) → null → 404.
export function parseListParams(searchParams: RawParams): ListParams | null {
  const rawSection = searchParams?.section;
  const rawPage = searchParams?.page;
  if (Array.isArray(rawSection) || Array.isArray(rawPage)) return null;

  const section = rawSection === undefined ? ALL_SECTION : sectionBySlug(rawSection);
  if (!section) return null;

  if (rawPage !== undefined && !/^[1-9]\d{0,4}$/.test(rawPage)) return null;
  return { section, page: rawPage === undefined ? 1 : Number(rawPage) };
}

// Адреса списку: значення за замовчуванням (усі, перша сторінка) в адресу не потрапляють.
export function listPath(basePath: ListBasePath, section: Section, page = 1): string {
  const query = new URLSearchParams();
  if (section.slug !== ALL_SECTION.slug) query.set("section", section.slug);
  if (page > 1) query.set("page", String(page));
  const queryString = query.toString();
  return queryString ? `${basePath}?${queryString}` : basePath;
}
