import BaseSection from "@/components/BaseSection";
import Wrapper from "@/components/Wrapper";
import NewsItem from "@/components/sections/news/NewsItem";
import type { Section } from "@/constants/news_sections";
import type { ListKind } from "@/services/newsApi";
import type { CardsPage } from "@/types/news";
import type { ListBasePath } from "@/utils/listParams";
import Pagination from "./Pagination";
import SectionTabs from "./SectionTabs";

interface Props {
  kind: ListKind;
  basePath: ListBasePath;
  sections: Section[];
  active: Section;
  data: CardsPage;
  locale: string;
}

// Список новин або фотозвітів: вкладки розділів, картки поточної сторінки, пагінація.
export default function CardsView({ kind, basePath, sections, active, data, locale }: Props) {
  const pageCount = Math.ceil(data.total / data.limit);

  return (
    <>
      <BaseSection style="pb-8">
        <Wrapper>
          <SectionTabs basePath={basePath} sections={sections} active={active} />
        </Wrapper>
      </BaseSection>
      <BaseSection>
        <Wrapper styles="pt-8 pb-[110px] relative">
          {data.items.length > 0 ? (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-y-6">
              {data.items.map(item => (
                <NewsItem item={item} key={item._id} part={kind} locale={locale} />
              ))}
            </div>
          ) : (
            <p className="text-center">Вибачте, по Вашому запиту нічого не знайдено</p>
          )}
          <Pagination basePath={basePath} section={active} page={data.page} pageCount={pageCount} />
        </Wrapper>
      </BaseSection>
    </>
  );
}
