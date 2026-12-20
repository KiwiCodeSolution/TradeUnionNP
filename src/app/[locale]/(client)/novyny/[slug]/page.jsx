import NewsPageComponent from "@/components/sections/news/NewsPageComponent";
import { BaseURL } from "@/constants/BaseUrl";
import { PREVIEW_ROBOTS, PreviewBanner, fetchAdminPreview } from "@/utils/adminPreview";
import { metaDescription, ogImages } from "@/utils/seo";
import { notFound } from "next/navigation";

// Новина за slug; бек відповідає 404, якщо її немає → сторінка 404.
// Next запам'ятовує однаковий fetch у межах запиту, тож generateMetadata і сторінка ходять на бек один раз.
// Чернетку чи архів (як і в списку новин — лише published) бачить тільки адмін: isPreview = true.
async function getNews(slug) {
  const response = await fetch(`${BaseURL}news/${encodeURIComponent(slug)}`, {
    method: "GET",
    cache: "no-store",
  });
  if (response.status === 404) {
    // чернетку й архів бек публічно не віддає — лише адміну через preview
    const preview = await fetchAdminPreview("news", slug);
    if (!preview) notFound();
    return { news: preview, isPreview: true };
  }
  if (!response.ok) throw new Error(`Failed to fetch news ${slug}: ${response.status}`);

  return { news: await response.json(), isPreview: false };
}

// notFound() тут спрацьовує до стримінгу (loading.jsx), тому відповідь — справжній 404.
export async function generateMetadata({ params: { locale, slug } }) {
  const { news, isPreview } = await getNews(slug);
  const metaTags = news.metaTags ?? [];
  // у кількох старих новин анонс порожній або «...» — тоді теги
  const preview = metaDescription(news.previewText);
  const description = preview.length >= 20 ? preview : metaTags.join(", ") || news.title;

  return {
    title: news.title,
    description,
    keywords: metaTags.join(", "),
    ...(isPreview && { robots: PREVIEW_ROBOTS }),
    // текст новин лише українською — /en-версія вказує на /uk
    alternates: { canonical: `/uk/novyny/${slug}` },
    openGraph: {
      title: news.title,
      description,
      url: `/uk/novyny/${slug}`,
      images: ogImages(locale, news.previewImg),
    },
  };
}

export default async function NewsPageBySlug({ params: { slug } }) {
  const { news, isPreview } = await getNews(slug);

  return (
    <main className="w-full bg-bgGrey news-page">
      {isPreview && <PreviewBanner />}
      <NewsPageComponent news={news} />
    </main>
  );
}
