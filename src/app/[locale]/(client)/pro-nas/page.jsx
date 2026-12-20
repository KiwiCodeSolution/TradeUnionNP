import AllAboutCompany from "@/components/sections/about/AllAboutCompany";
import History from "@/components/sections/about/History";
import StatutoryDocuments from "@/components/sections/about/StatutoryDocuments";
import VideoSection from "@/components/sections/about/VideoSection";
import HeroAboutPage from "@/components/sections/hero/HeroAboutPage";
import { getTranslations } from "next-intl/server";
import { INTERVIEW_SECTION } from "@/constants/news_sections";
import { getCardsPage } from "@/services/newsApi";
import BlogSection from "@/components/sections/blog/BlogSection";
import { pageAlternates, ogImages } from "@/utils/seo";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale });

  return {
    title: t("Root.Metadata_AboutUs_Page"),
    description: t("Root.Description_AboutUs_Page"),
    metadataBase: new URL("https://profspilka.org"),
    alternates: pageAlternates(locale, "/pro-nas"),
    openGraph: {
      title: t("Root.Metadata_AboutUs_Page"),
      url: `/${locale}/pro-nas`,
      images: ogImages(locale),
    },
  };
}

export default async function AboutUsPage({ params }) {
  // 3 найновіші інтерв'ю; бек недоступний — сторінка без цього блоку
  const interviews = await getCardsPage("news", { limit: 3, section: INTERVIEW_SECTION }).catch(
    () => null
  );
  const blogItems = interviews?.items ?? [];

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
