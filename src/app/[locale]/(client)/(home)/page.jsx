import CollectiveAgreement from "@/components/sections/agreements/CollectiveAgreement";
import ContactSection from "@/components/sections/contactForm/ContactSection";
import DirectionsWork from "@/components/sections/directionsWork/DirectionsWork";
import FinancialAid from "@/components/sections/financialAid/FinancialAid";
import HeroHomePage from "@/components/sections/hero/HeroHomePage";
import Interview from "@/components/sections/interview/Interview";
import NewsSectionHomePage from "@/components/sections/news/NewsSectionHomePage";
import Values from "@/components/sections/numbers/ValuesHomepage";
import { getHomeNews } from "@/services/newsApi";
import { pageAlternates, ogImages } from "@/utils/seo";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale });

  return {
    alternates: pageAlternates(locale, ""),
    openGraph: { title: t("Root.Metadata_Home_Page"), url: `/${locale}`, images: ogImages(locale) },
  };
}

export default async function ClientHome({ params }) {
  const news = await getHomeNews(params.locale);

  return (
    <main className="flex flex-col relative min-h-[2000px]">
      <HeroHomePage />
      {/* <FinancialAid /> */}
      <Values />
      <CollectiveAgreement />
      <DirectionsWork locale={params.locale} />
      {/* <Interview locale={params.locale} /> */}
      <NewsSectionHomePage locale={params.locale} items={news} />
      <ContactSection bgStyle={"bg-bgGrey"} locale={params.locale} />
    </main>
  );
}
