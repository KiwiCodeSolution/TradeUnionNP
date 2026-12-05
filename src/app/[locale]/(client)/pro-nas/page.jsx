import AllAboutCompany from "@/components/sections/about/AllAboutCompany";
import History from "@/components/sections/about/History";
import StatutoryDocuments from "@/components/sections/about/StatutoryDocuments";
import VideoSection from "@/components/sections/about/VideoSection";
import HeroAboutPage from "@/components/sections/hero/HeroAboutPage";
import { getTranslations } from "next-intl/server";
import { getNewsCards } from "@/services/newsCards";
import BlogSection from "@/components/sections/blog/BlogSection";
import { pageAlternates } from "@/utils/seo";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale });

  return {
    title: t("Root.Metadata_AboutUs_Page"),
    metadataBase: new URL("https://profspilka.org"),
    alternates: pageAlternates(locale, "/pro-nas"),
    openGraph: {
      title: t("Root.Metadata_AboutUs_Page"),
      url: `/${locale}/pro-nas`,
    },
  };
}

export default async function AboutUsPage({ params }) {
  // новини вже від нових до старих; бек недоступний — сторінка без блоку інтерв'ю
  const allNews = await getNewsCards().catch(() => []);
  const blogItems = allNews.filter(n => n.sections.includes("Інтерв`ю")).slice(0, 3);

  return (
    <main className="w-full">
      <HeroAboutPage />
      <AllAboutCompany />
      <StatutoryDocuments />
      <VideoSection />
      <History />
      {blogItems && blogItems.length > 0 && (
        <BlogSection locale={params.locale} items={blogItems} />
      )}
    </main>
  );
}
