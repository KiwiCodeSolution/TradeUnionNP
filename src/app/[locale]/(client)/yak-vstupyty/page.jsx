import { getTranslations } from "next-intl/server";
import HeroJoinPage from "@/components/sections/join/HeroJoinPage";
import StepsFiveAndSix from "@/components/sections/join/StepsFiveAndSix";
import StepFour from "@/components/sections/join/StepFour";
import StepOne from "@/components/sections/join/StepOne";
import StepsTwoAndThree from "@/components/sections/join/StepsTwoAndThree";
import StepSeven from "@/components/sections/join/StepSeven";
import ManagersActions from "@/components/sections/join/ManagersActions";
import NewsSectionHomePage from "@/components/sections/news/NewsSectionHomePage";
import { getHomeNews } from "@/services/newsApi";
import { pageAlternates, ogImages } from "@/utils/seo";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale });

  return {
    title: t("Root.Metadata_Join_Page"),
    description: t("Root.Description_Join_Page"),
    metadataBase: new URL("https://profspilka.org"),
    alternates: pageAlternates(locale, "/yak-vstupyty"),
    openGraph: {
      title: t("Root.Metadata_Join_Page"),
      url: `/${locale}/yak-vstupyty`,
      images: ogImages(locale),
    },
  };
}

export default async function HowToJoinLayout({ params }) {
  const news = await getHomeNews(params.locale);

  return (
    <main className="w-full pb-[111px]">
      <HeroJoinPage />
      <StepOne />
      <StepsTwoAndThree />
      <StepFour />
      <StepsFiveAndSix />
      <StepSeven />
      <ManagersActions />
      <NewsSectionHomePage locale={params.locale} page={"join"} items={news} />
    </main>
  );
}
