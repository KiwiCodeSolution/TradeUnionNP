import PrivacyPolicy from "@/components/sections/privacy/PrivacyPolicy";
import { PRIVACY_PATH } from "@/constants/consent";
import { getTranslations } from "next-intl/server";
import { pageAlternates, ogImages } from "@/utils/seo";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale });

  return {
    title: t("Root.Metadata_Privacy_Page"),
    description: t("Root.Description_Privacy_Page"),
    alternates: pageAlternates(locale, PRIVACY_PATH),
    openGraph: {
      title: t("Root.Metadata_Privacy_Page"),
      url: `/${locale}${PRIVACY_PATH}`,
      images: ogImages(locale),
    },
  };
}

export default function PrivacyPolicyPage({ params }) {
  return (
    <main className="w-full min-h-screen">
      <PrivacyPolicy locale={params.locale} />
    </main>
  );
}
