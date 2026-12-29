import CookieConsent from "@/components/CookieConsent";
import Header from "@/components/Header.jsx";
import Footer from "@/components/sections/footer/Footer";

import { headers } from "next/headers";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { Toaster } from "react-hot-toast";
import { roboto } from "./fonts";
import "./globals.css";

import ButtonsWrapper from "@/components/ButtonsWrapper";
import { fetchContacts } from "@/services/contactsService";
import { SITE_URL, ogImages } from "@/utils/seo";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale });

  return {
    title: t("Root.Metadata_Home_Page"),
    description: t("Root.Description"),
    content: t("Root.Content"),
    metadataBase: new URL(SITE_URL),
    openGraph: {
      title: t("Root.Metadata_Home_Page"),
      url: "https://profspilka.org",
      images: ogImages(locale),
    },
    icons: {
      icon: "/favicon.ico",
    },
  };
}

export default async function RootLayout({ children, params: { locale } }) {
  const messages = await getMessages();

  const contacts = await fetchContacts();
  const [{ _id, __v, ...initialContacts }] = contacts;

  return (
    <html lang={locale} className="h-full">
      <body className={`${roboto.className} min-h-screen flex flex-col`}>
        <NextIntlClientProvider messages={messages}>
          <div className="flex flex-col min-h-screen ">
            <Header locale={locale} contacts={initialContacts} />

            {/* Контейнер для основного контенту */}
            <div className="flex-grow">{children}</div>
            <ButtonsWrapper locale={locale} contacts={initialContacts} />
            <Footer locale={locale} />
          </div>
          <CookieConsent nonce={headers().get("x-nonce") ?? undefined} />
          <Toaster />
          <div id="modal-root"></div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
