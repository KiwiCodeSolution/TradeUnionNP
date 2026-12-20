import NewsPathHero from "@/components/sections/news/NewsPathHero";
import CardsView from "@/components/sections/list/CardsView";
import { SECTIONS } from "@/constants/news_sections";
import { getTranslations } from "next-intl/server";
import { listPath } from "@/utils/listParams";
import { loadList } from "@/utils/loadList";
import { pageAlternates, ogImages } from "@/utils/seo";

// Генерація метаданих для сторінки: canonical від розділу й сторінки
export async function generateMetadata({ params: { locale }, searchParams }) {
  const t = await getTranslations({ locale });
  const { list } = await loadList("news", searchParams, SECTIONS);
  const path = listPath("/novyny", list.section, list.page);

  return {
    title: t("Root.Metadata_News_Page"),
    description: t("Root.Description_News_Page"),
    metadataBase: new URL("https://profspilka.org"),
    alternates: pageAlternates(locale, path),
    openGraph: {
      title: t("Root.Metadata_News_Page"),
      url: `/${locale}${path}`,
      images: ogImages(locale),
    },
  };
}

export default async function NewsPage({ params: { locale }, searchParams }) {
  // бек недоступний → data = null → текст «Новини відсутні, або виникла помилка»
  const { list, data } = await loadList("news", searchParams, SECTIONS);

  const sorryText =
    locale === "uk"
      ? "Новини відсутні, або виникла помилка"
      : "Sorry, there are no news, or an error has occurred";

  return (
    <main className="w-full bg-bgGrey">
      <NewsPathHero />
      {data ? (
        <CardsView
          kind="news"
          basePath="/novyny"
          sections={SECTIONS}
          active={list.section}
          data={data}
          locale={locale}
        />
      ) : (
        <p className="text-center text-2xl">{sorryText}</p>
      )}
    </main>
  );
}
