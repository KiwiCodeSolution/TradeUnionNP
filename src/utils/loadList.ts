import { notFound } from "next/navigation";
import type { Section } from "@/constants/news_sections";
import { getCardsPage, type ListKind } from "@/services/newsApi";
import { parseListParams } from "@/utils/listParams";

type SearchParams = Parameters<typeof parseListParams>[0];

// Параметри сторінки списку + дані. Неіснуюча сторінка (невідомий розділ, page=abc, page за межами)
// → notFound(). Викликається і в generateMetadata, і на сторінці: перевірка до стримінгу
// (loading.jsx) дає справжній 404, а не «soft 404» зі статусом 200; запит до бека спільний.
export async function loadList(kind: ListKind, searchParams: SearchParams, sections: Section[]) {
  const list = parseListParams(searchParams);
  if (!list || !sections.includes(list.section)) notFound();

  // бек недоступний → data = null (сторінка покаже повідомлення, а не помилку)
  const data = await getCardsPage(kind, list).catch(() => null);
  if (data && list.page > 1 && data.items.length === 0) notFound();

  return { list, data };
}
