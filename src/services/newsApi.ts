import { BaseURL, BaseURLImage } from "@/constants/BaseUrl";
import { ALL_SECTION, SECTIONS, type Section } from "@/constants/news_sections";
import type { CardsPage, NewsCard } from "@/types/news";
import { withSiteOrigin } from "@/utils/siteOrigin";

// Лише для серверних компонентів. Бек віддає картки порціями (без повного тексту).

export type ListKind = "news" | "photo";

const ENDPOINT: Record<ListKind, string> = { news: "news", photo: "gallerey" };

export const PAGE_SIZE = 9;

// Публікація з адмінки з'являється на сайті не пізніше ніж за хвилину
const REVALIDATE_SECONDS = 60;

export async function getCardsPage(
  kind: ListKind,
  {
    page = 1,
    limit = PAGE_SIZE,
    section = ALL_SECTION,
  }: { page?: number; limit?: number; section?: Section } = {}
): Promise<CardsPage> {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (section.slug !== ALL_SECTION.slug) query.set("section", section.name);

  const res = await fetch(`${BaseURL}${ENDPOINT[kind]}?${query}`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) throw new Error(`Failed to fetch ${kind} page: ${res.status}`);
  const data: CardsPage = await res.json();
  return {
    ...data,
    items: data.items.map(item => ({ ...item, cover: withSiteOrigin(item.cover, BaseURLImage) })),
  };
}

const time = (date: string | null) => Date.parse(date || "") || 0;

// Блок «Новини» (головна, «Як вступити»): по 3 найновіші загалом і в кожному розділі-вкладці.
// Блок є лише в укр. версії; бек недоступний — порожній список (блок покаже «не знайдені»).
export async function getHomeNews(locale: string, perSection = 3): Promise<NewsCard[]> {
  if (locale !== "uk") return [];
  try {
    const pages = await Promise.all(
      SECTIONS.map(section => getCardsPage("news", { limit: perSection, section }))
    );
    const unique = new Map(pages.flatMap(page => page.items).map(card => [card._id, card]));
    return [...unique.values()].sort((a, b) => time(b.publishDate) - time(a.publishDate));
  } catch {
    return [];
  }
}

// Для sitemap: адреса й дати всіх опублікованих новин. Помилка має зламати генерацію.
export async function getNewsSitemap(): Promise<{ slug: string; publishDate: string | null }[]> {
  const res = await fetch(`${BaseURL}news/sitemap`, { cache: "no-store" });
  if (!res.ok) throw new Error(`sitemap: news/sitemap → ${res.status}`);
  return res.json();
}

// Для sitemap: slug усіх опублікованих фотозвітів. Бек віддає їх порціями (до 50),
// тому йдемо по сторінках до кінця. Помилка має зламати генерацію.
const MAX_PAGE_SIZE = 50;

export async function getReportsSitemap(): Promise<{ slug: string }[]> {
  const slugs: { slug: string }[] = [];
  for (let page = 1; ; page++) {
    const { items, total } = await getCardsPage("photo", { page, limit: MAX_PAGE_SIZE });
    slugs.push(...items.map(({ slug }) => ({ slug })));
    if (items.length === 0 || page * MAX_PAGE_SIZE >= total) return slugs;
  }
}
