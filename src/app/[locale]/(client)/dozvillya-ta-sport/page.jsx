import ContactSection from "@/components/sections/contactForm/ContactSection";
import HeroRecreationPage from "@/components/sections/recreation/HeroRecreationPage";
import PhotoReports from "@/components/sections/recreation/PhotoReports";
import PrincipleRecreation from "@/components/sections/recreation/PrincipleRecreation";
import RecreationActivity from "@/components/sections/recreation/RecreationActivity";
import RecreationProjects from "@/components/sections/recreation/RecreationProjects";
import StatuteRecreationPage from "@/components/sections/recreation/StatuteRecreationPage";
import { getCardsPage } from "@/services/newsApi";
import { getTranslations } from "next-intl/server";
import { pageAlternates, ogImages } from "@/utils/seo";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale });

  return {
    title: t("Root.Metadata_Recreation_Page"),
    description: t("Root.Description_Recreation_Page"),
    metadataBase: new URL("https://profspilka.org"),
    alternates: pageAlternates(locale, "/dozvillya-ta-sport"),
    openGraph: {
      title: t("Root.Metadata_Recreation_Page"),
      url: `/${locale}/dozvillya-ta-sport`,
      images: ogImages(locale),
    },
  };
}

export default async function RecreationPage({ params }) {
  // 3 найновіші фотозвіти; бек недоступний — блок покаже повідомлення про помилку
  const reports = await getCardsPage("photo", { limit: 3 }).catch(() => null);

  return (
    <main className="w-full bg-bgGrey">
      <HeroRecreationPage />
      <StatuteRecreationPage />
      <RecreationActivity />
      <PrincipleRecreation />
      {params.locale === "uk" && <RecreationProjects />}
      <ContactSection bgStyle={"bg-bgGrey"} />
      {params.locale === "uk" && (
        <PhotoReports items={reports?.items ?? []} locale={params.locale} />
      )}
    </main>
  );
}
