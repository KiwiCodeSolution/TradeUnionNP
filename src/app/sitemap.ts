import type { MetadataRoute } from "next";
import { BaseURL } from "@/constants/BaseUrl";
import { getNewsSitemap, getReportsSitemap } from "@/services/newsApi";
import { LOCALES, SITE_URL } from "@/utils/seo";

// Генерується на запит: build не залежить від доступності API (боти ходять рідко).
export const dynamic = "force-dynamic";

// Публічні сторінки з обома мовами. Без пошуку й підписки (службові).
const STATIC_PATHS = [
  "",
  "/pro-nas",
  "/novyny",
  "/foto",
  "/ppo",
  "/kontakty",
  "/blanky",
  "/kolektyvnyy-dohovir",
  "/zakhyst-trudovykh-prav",
  "/materialna-dopomoga",
  "/ozdorovlennya",
  "/dozvillya-ta-sport",
  "/zakhysnyky",
  "/ya-profspilka",
  "/yak-vstupyty",
  "/zvernennya",
  "/uhoda-korystuvacha",
  "/polityka-konfidentsiynosti",
];

type Office = { link?: string; is_active?: boolean };

// Помилка API має зламати генерацію (бот повторить), а не віддати sitemap без розділів.
async function getJson<T>(path: string): Promise<T[]> {
  const res = await fetch(`${BaseURL}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`sitemap: ${path} → ${res.status}`);
  return res.json();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [news, reports, offices] = await Promise.all([
    getNewsSitemap(),
    getReportsSitemap(),
    getJson<Office>("ppo"),
  ]);

  const staticPages = STATIC_PATHS.flatMap(path =>
    LOCALES.map(locale => ({
      url: `${SITE_URL}/${locale}${path}`,
      alternates: {
        languages: Object.fromEntries(LOCALES.map(l => [l, `${SITE_URL}/${l}${path}`])),
      },
    }))
  );

  // Ті самі умови, що й у списках на сайті. Контент лише українською → лише /uk.
  const newsPages = news.map(item => ({
    url: `${SITE_URL}/uk/novyny/${encodeURIComponent(item.slug)}`,
    ...(item.publishDate && { lastModified: item.publishDate }),
  }));

  // Бек віддає лише опубліковані фотозвіти.
  const reportPages = reports
    .filter(item => item.slug)
    .map(item => ({ url: `${SITE_URL}/uk/foto/${encodeURIComponent(item.slug)}` }));

  const officePages = offices
    .filter(item => item.is_active !== false && item.link?.startsWith("/ppo/"))
    .map(item => ({ url: `${SITE_URL}/uk${item.link}` }));

  return [...staticPages, ...newsPages, ...reportPages, ...officePages];
}
