import { ogImages } from "@/utils/seo";
import NewsPageComponent from "@/components/sections/news/NewsPageComponent";
import { BaseURL } from "@/constants/BaseUrl";
import { PREVIEW_ROBOTS, PreviewBanner, fetchAdminPreview } from "@/utils/adminPreview";
import { notFound } from "next/navigation";

// Фотозвіт за slug; бек відповідає 404, якщо його немає → сторінка 404.
// Next запам'ятовує однаковий fetch у межах запиту, тож generateMetadata і сторінка ходять на бек один раз.
// Чернетку чи архів (як і в списку фотозвітів — лише published) бачить тільки адмін: isPreview = true.
async function getReport(slug) {
  const response = await fetch(`${BaseURL}gallerey/${encodeURIComponent(slug)}`, {
    method: "GET",
    cache: "no-store",
  });
  if (response.status === 404) {
    // чернетку й архів бек публічно не віддає — лише адміну через preview
    const preview = await fetchAdminPreview("gallerey", slug);
    if (!preview) notFound();
    return { report: preview, isPreview: true };
  }
  if (!response.ok) throw new Error(`Failed to fetch report ${slug}: ${response.status}`);

  return { report: await response.json(), isPreview: false };
}

// notFound() тут спрацьовує до стримінгу (loading.jsx), тому відповідь — справжній 404.
export async function generateMetadata({ params: { locale, slug } }) {
  const { report, isPreview } = await getReport(slug);
  const metaTags = report.metaTags ?? [];
  // previewText у фотозвітах переважно «...» — беремо теги, як і раніше
  const description = metaTags.join(", ") || report.title;

  return {
    title: report.title,
    description,
    keywords: metaTags.join(", "),
    ...(isPreview && { robots: PREVIEW_ROBOTS }),
    // фотозвіти лише українською — /en-версія вказує на /uk
    alternates: { canonical: `/uk/foto/${slug}` },
    openGraph: {
      title: report.title,
      description,
      url: `/uk/foto/${slug}`,
      images: ogImages(locale, report.previewImg),
    },
  };
}

export default async function ReportPageBySlug({ params: { slug } }) {
  const { report, isPreview } = await getReport(slug);

  return (
    <main className="w-full bg-bgGrey news-page">
      {isPreview && <PreviewBanner />}
      <NewsPageComponent news={report} />
    </main>
  );
}
