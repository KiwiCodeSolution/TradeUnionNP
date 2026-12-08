import UserAgreement from "@/components/sections/userAgreement/UserAgreement";
import { getTranslations } from "next-intl/server";
import { pageAlternates } from "@/utils/seo";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale });

  return {
    title: t("Root.Metadata_UserAgreement_Page"),
    metadataBase: new URL("https://profspilka.org"),
    alternates: pageAlternates(locale, "/uhoda-korystuvacha"),
    openGraph: {
      title: t("Root.Metadata_UserAgreement_Page"),
      url: `/${locale}/uhoda-korystuvacha`,
    },
  };
}

export default function UserAgreementPage({ params }) {
  return (
    <main className="w-full">
      <UserAgreement locale={params.locale} />
    </main>
  );
}
