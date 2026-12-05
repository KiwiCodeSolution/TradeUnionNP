import { BaseURL, BaseURLImage } from "@/constants/BaseUrl";
import { NEWS_SECTIONS } from "@/constants/news_sections";
import type { News, NewsCard } from "@/types/news";
import { extractFirstImage } from "@/utils/extractFirstImage";

// Лише для серверних компонентів.
// Бек віддає всі новини з повним текстом (~40 МБ). Картки отримують лише прев'ю (~300 КБ),
// а сервер тягне повний список не частіше ніж раз на хвилину.
// Тимчасово, до пагінації на беку (етап 2).

const TTL_MS = 60_000;
const EMPTY_PREVIEW = 'src="/preview/qwerty.jpeg"';

let cache: { at: number; items: NewsCard[] } | null = null;
let inFlight: Promise<NewsCard[]> | null = null;

function coverOf(news: News): string | null {
  if (news.previewImg && news.previewImg !== EMPTY_PREVIEW) {
    return `${BaseURLImage}${news.previewImg}`;
  }
  // запасний варіант — перша картинка з тексту, але не base64 (бувають по кілька МБ)
  const first = extractFirstImage(news.content || "");
  return first && !first.startsWith("data:") ? first : null;
}

function toCard(news: News): NewsCard {
  return {
    _id: news._id,
    slug: news.slug,
    title: news.title,
    previewText: news.previewText || "",
    publishDate: news.publishDate || null,
    sections: news.sections || [],
    status: news.status,
    cover: coverOf(news),
  };
}

const time = (date: string | null) => Date.parse(date || "") || 0;

async function load(): Promise<NewsCard[]> {
  const res = await fetch(`${BaseURL}news`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch news: ${res.status}`);
  const all: News[] = await res.json();

  return all
    .filter(news => news.status === "published")
    .map(toCard)
    .sort((a, b) => time(b.publishDate) - time(a.publishDate));
}

// Опубліковані новини, від нових до старих.
export async function getNewsCards(): Promise<NewsCard[]> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.items;

  inFlight ??= load()
    .then(items => {
      cache = { at: Date.now(), items };
      return items;
    })
    .finally(() => {
      inFlight = null;
    });

  try {
    return await inFlight;
  } catch (error) {
    if (cache) return cache.items; // бек недоступний — краще застарілий список, ніж помилка
    throw error;
  }
}

// Блок «Новини» (головна, «Як вступити»): по 3 найновіші загалом і в кожному розділі-вкладці.
// Блок є лише в укр. версії; бек недоступний — порожній список (блок покаже «не знайдені»).
export async function getHomeNews(locale: string, perSection = 3): Promise<NewsCard[]> {
  if (locale !== "uk") return [];
  const cards = await getNewsCards().catch((): NewsCard[] => []);

  const picked = new Set<NewsCard>(cards.slice(0, perSection));
  for (const section of NEWS_SECTIONS) {
    cards
      .filter(card => card.sections.includes(section))
      .slice(0, perSection)
      .forEach(card => picked.add(card));
  }
  return cards.filter(card => picked.has(card));
}
