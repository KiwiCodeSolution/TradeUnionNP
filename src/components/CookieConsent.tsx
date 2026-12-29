"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Analytics from "@/components/Analytics";
import {
  CONSENT_COOKIE,
  CONSENT_MAX_AGE_SECONDS,
  GA_ID,
  OPEN_COOKIE_SETTINGS_EVENT,
  PRIVACY_PATH,
} from "@/constants/consent";
import { Link } from "@/navigation";

type Choice = "granted" | "denied";

const readChoice = (): Choice | null => {
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=(granted|denied)`));
  return match ? (match[1] as Choice) : null;
};

// _ga-cookie ставляться на батьківський домен, тому видаляємо для всіх його варіантів
const removeAnalyticsCookies = () => {
  const parts = window.location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];

  document.cookie.split("; ").forEach(entry => {
    const name = entry.split("=")[0];
    if (name !== "_ga" && !name.startsWith("_ga_")) return;
    domains.forEach(domain => {
      document.cookie = `${name}=; max-age=0; path=/${domain}`;
    });
  });
};

const buttonStyle =
  "h-12 px-6 rounded-full border border-red font-bold text-red hover:bg-red hover:text-white";

const CookieConsent = ({ nonce }: { nonce?: string }) => {
  const t = useTranslations("Consent");
  const [choice, setChoice] = useState<Choice | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const saved = readChoice();
    setChoice(saved);
    setIsOpen(!saved);
    // відмова або ще немає вибору: cookie, лишені до появи банера, прибираємо
    if (saved !== "granted") removeAnalyticsCookies();

    const open = () => setIsOpen(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
  }, []);

  const choose = (next: Choice) => {
    document.cookie = `${CONSENT_COOKIE}=${next}; max-age=${CONSENT_MAX_AGE_SECONDS}; path=/; SameSite=Lax`;
    setIsOpen(false);

    // уже завантажений скрипт Analytics вимикається лише перезавантаженням сторінки
    if (choice === "granted" && next === "denied") {
      (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = true;
      removeAnalyticsCookies();
      window.location.reload();
      return;
    }
    setChoice(next);
  };

  return (
    <>
      {choice === "granted" && <Analytics nonce={nonce} />}
      {isOpen && (
        <section
          aria-label={t("title")}
          className="fixed bottom-0 left-0 right-0 z-[1100] bg-white shadow-itemShadow p-4 md:p-6"
        >
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-4 md:items-center">
            <p className="text-base text-main flex-1">
              {t("text")}{" "}
              <Link href={PRIVACY_PATH} className="text-red underline underline-offset-2">
                {t("more")}
              </Link>
            </p>
            <div className="flex gap-3">
              <button type="button" className={buttonStyle} onClick={() => choose("denied")}>
                {t("decline")}
              </button>
              <button type="button" className={buttonStyle} onClick={() => choose("granted")}>
                {t("accept")}
              </button>
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default CookieConsent;
