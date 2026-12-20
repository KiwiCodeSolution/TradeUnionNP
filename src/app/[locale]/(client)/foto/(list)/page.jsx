import PhotoPathHero from "@/components/sections/photo/PhotoPathHero";
import CardsView from "@/components/sections/list/CardsView";
import { PHOTO_SECTIONS } from "@/constants/news_sections";
import { getTranslations } from "next-intl/server";
import { listPath } from "@/utils/listParams";
import { loadList } from "@/utils/loadList";
import { pageAlternates, ogImages } from "@/utils/seo";

export async function generateMetadata({ params: { locale }, searchParams }) {
  const t = await getTranslations({ locale });
  const { list } = await loadList("photo", searchParams, PHOTO_SECTIONS);
  const path = listPath("/foto", list.section, list.page);

  return {
    title: t("Root.Metadata_Photo_Page"),
    description: t("Root.Description_Photo_Page"),
    metadataBase: new URL("https://profspilka.org"),
    alternates: pageAlternates(locale, path),
    openGraph: {
      title: t("Root.Metadata_Photo_Page"),
      url: `/${locale}${path}`,
      images: ogImages(locale),
    },
  };
}

export default async function PhotoPage({ params: { locale }, searchParams }) {
  // розділ без фотозвітів (напр. «Стаття») — немає такої сторінки → 404
  const { list, data } = await loadList("photo", searchParams, PHOTO_SECTIONS);

  return (
    <main className="w-full bg-bgGrey">
      <PhotoPathHero />
      {data ? (
        <CardsView
          kind="photo"
          basePath="/foto"
          sections={PHOTO_SECTIONS}
          active={list.section}
          data={data}
          locale={locale}
        />
      ) : (
        <p className="text-center py-10">Інформація відсутня</p>
      )}
    </main>
  );
}
