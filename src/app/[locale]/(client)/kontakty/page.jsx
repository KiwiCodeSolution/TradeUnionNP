import Management from "@/components/sections/contacts/Management";
import Map from "@/components/sections/contacts/Map";
import RegionalOffices from "@/components/sections/contacts/RegionalOffices";
import TitleContactsPage from "@/components/sections/contacts/TitleContactsPage";
import { BaseURL } from "@/constants/BaseUrl";
import { getTranslations } from "next-intl/server";
import { pageAlternates, ogImages } from "@/utils/seo";

async function getRegionalOfficesData() {
  const res = await fetch(`${BaseURL}ppo`, {
    method: "GET",
    cache: "no-store",
  });

  if (!res.ok) {
    return [];
  }

  return res.json();
}

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale });

  return {
    title: t("Root.Metadata_Contacts_Page"),
    description: t("Root.Description_Contacts_Page"),
    metadataBase: new URL("https://profspilka.org"),
    alternates: pageAlternates(locale, "/kontakty"),
    openGraph: {
      title: t("Root.Metadata_Contacts_Page"),
      url: `/${locale}/kontakty`,
      images: ogImages(locale),
    },
  };
}

export default async function ContactsPage() {
  const officesData = await getRegionalOfficesData();

  return (
    <main className="w-full bg-bgGrey">
      <TitleContactsPage />
      {officesData.length > 0 ? (
        <Map items={officesData} />
      ) : (
        <p className="text-center py-10">Інформація про контакти відсутня</p>
      )}

      <Management />
      {officesData.length > 0 ? (
        <RegionalOffices items={officesData} />
      ) : (
        <p className="text-center py-10">Інформація про контакти відсутня</p>
      )}
    </main>
  );
}
