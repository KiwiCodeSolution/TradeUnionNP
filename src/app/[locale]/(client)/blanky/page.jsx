import ContactSection from "@/components/sections/contactForm/ContactSection";
import StatementsList from "@/components/sections/templates/StatementsList";
import TemplatesList from "@/components/sections/templates/TemplatesList";
import { getTranslations } from "next-intl/server";
import { pageAlternates, ogImages } from "@/utils/seo";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale });

  return {
    title: t("Root.Metadata_Blanks_Page"),
    description: t("Root.Description_Blanks_Page"),
    metadataBase: new URL("https://profspilka.org"),
    alternates: pageAlternates(locale, "/blanky"),
    openGraph: {
      title: t("Root.Metadata_Blanks_Page"),
      url: `/${locale}/blanky`,
      images: ogImages(locale),
    },
  };
}

export default function BlanksPage({ params }) {
  return (
    <main className="w-full">
      <TemplatesList />
      <StatementsList />
      <ContactSection bgStyle={"bg-bgGrey"} locale={params.locale} />
    </main>
  );
}
