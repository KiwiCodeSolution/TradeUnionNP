import AppealCta from "@/components/sections/appeal/AppealCta";
import AppealTypes from "@/components/sections/appeal/AppealTypes";
import FAQ from "@/components/sections/appeal/FAQ";
import HeroAppealSections from "@/components/sections/appeal/HeroAppealSections";
import Reviews from "@/components/sections/appeal/Reviews";
import ContactSection from "@/components/sections/contactForm/ContactSection";
import Cases from "@/components/sections/protection/Cases";
import { fetchContacts } from "@/services/contactsService";
import { getTranslations } from "next-intl/server";
import { pageAlternates } from "@/utils/seo";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale });

  return {
    title: t("Root.Metadata_Appeal_Page"),
    metadataBase: new URL("https://profspilka.org"),
    alternates: pageAlternates(locale, "/zvernennya"),
    openGraph: {
      title: t("Root.Metadata_Appeal_Page"),
      url: `/${locale}/zvernennya`,
    },
  };
}

export default async function AppealPage() {
  const [contacts] = await fetchContacts();

  return (
    <main className="w-full bg-bgGrey">
      <HeroAppealSections />
      <AppealTypes />
      <FAQ />
      <Cases />
      <Reviews />
      <AppealCta email={contacts.mail} chatBotLink={contacts.telegrambot} />
    </main>
  );
}
