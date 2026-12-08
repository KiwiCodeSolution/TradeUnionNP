import { useTranslations } from "next-intl";
import BaseSection from "@/components/BaseSection";
import PathPage from "@/components/PathPage";
import Wrapper from "@/components/Wrapper";

const NewsPathHero = () => {
  const t = useTranslations("News");
  return (
    <BaseSection style={""}>
      <Wrapper>
        <PathPage endPath={t(`path`)} />
        {/* видимого заголовка в макеті немає — h1 для пошуковиків і скрінрідерів */}
        <h1 className="sr-only">{t(`path`)}</h1>
      </Wrapper>
    </BaseSection>
  );
};

export default NewsPathHero;
