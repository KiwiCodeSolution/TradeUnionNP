import RegionalOffices from "@/components/sections/regional_offices/RegionalOffices";
import TitleRegionOfficesPage from "@/components/sections/regional_offices/TitleRegionOfficesPage";
import { BaseURL } from "@/constants/BaseUrl";
import { getTranslations } from "next-intl/server";
import { pageAlternates, ogImages } from "@/utils/seo";

async function getRegionalOfficesData() {
  try {
    const res = await fetch(`${BaseURL}ppo`, {
      method: "GET",
      cache: "no-store",
    });

    if (!res.ok) {
      return [];
    }

    return res.json();
  } catch (error) {
    console.error("Помилка завантаження:", error);
    return [];
  }
}

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale });

  return {
    title: t("Root.Metadata_RegionalCells_Page"),
    description: t("Root.Description_RegionalCells_Page"),
    metadataBase: new URL("https://profspilka.org"),
    alternates: pageAlternates(locale, "/ppo"),
    openGraph: {
      title: t("Root.Metadata_RegionalCells_Page"),
      url: `/${locale}/ppo`,
      images: ogImages(locale),
    },
  };
}

export default async function RegionalCellsPage({ params: { locale } }) {
  const officesData = await getRegionalOfficesData();

  const officesVisible = Array.isArray(officesData)
    ? officesData
        .map(({ phone, email, ...rest }) => rest) // забираємо закриті дані
        .filter(el => el.is_active !== false)
        .sort((a, b) => a.region.localeCompare(b.region))
    : [];

  return (
    <main className="w-full bg-bgGrey">
      <TitleRegionOfficesPage />
      {officesVisible.length > 0 ? (
        <RegionalOffices items={officesVisible} locale={locale} />
      ) : (
        <p className="text-center py-10">Немає доступних регіональних осередків</p>
      )}
    </main>
  );
}
