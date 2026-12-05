import BaseSection from "@/components/BaseSection";
import Wrapper from "@/components/Wrapper";
import RegionalOffice from "@/components/sections/regional_offices/RegionalOffice";
import RegionalOfficePageItem from "@/components/sections/regional_offices/RegionalOfficePageItem";
import { BaseURL } from "@/constants/BaseUrl";
import { PREVIEW_ROBOTS, PreviewBanner, previewOrNotFound } from "@/utils/adminPreview";
import { notFound } from "next/navigation";

// ППО за slug. Немає → 404. Прихована (як у списку на /ppo) → 404 для всіх, крім адміна (isPreview).
// notFound() у generateMetadata спрацьовує до стримінгу, тому статус — справжній 404.
async function getOffice(slug) {
  const res = await fetch(`${BaseURL}ppo/link/${encodeURIComponent(slug)}`, {
    method: "GET",
    cache: "no-store",
  });
  if (res.status === 404) notFound();
  if (!res.ok) {
    throw new Error(`Failed to fetch ppo by slug ${slug}`);
  }

  const office = await res.json();
  const isPreview = await previewOrNotFound(office.is_active !== false);

  return { office, isPreview };
}

export async function generateMetadata({ params: { slug } }) {
  const { office, isPreview } = await getOffice(slug);
  const description = office.director
    ? `${office.region}. Голова: ${office.director}`
    : `${office.region}`;

  return {
    title: `${office.region}`,
    description,
    ...(isPreview && { robots: PREVIEW_ROBOTS }),
    // дані ППО лише українською — /en-версія вказує на /uk
    alternates: { canonical: `/uk/ppo/${slug}` },
    openGraph: { title: `${office.region}`, description, url: `/uk/ppo/${slug}` },
  };
}

export default async function RegionalCellsBySlugPage({ params: { slug } }) {
  const { office, isPreview } = await getOffice(slug);

  return (
    <main className="w-full bg-bgGrey">
      {isPreview && <PreviewBanner />}
      <BaseSection style={"h-full"}>
        <Wrapper styles={"py-10"}>
          {/* картка рендериться лише в браузері — h1 віддаємо з сервера; видима назва є в картці */}
          <h1 className="sr-only">{office.region}</h1>
          <RegionalOffice item={office} source={"search"} />
        </Wrapper>
      </BaseSection>
    </main>
  );
}
