"use client";
import { useState } from "react";
import BlogItem from "../blog/BlogItem";
import { SECTIONS, ALL_SECTION } from "@/constants/news_sections";
import LinkButton from "@/components/UI/buttons/LinkButton";

// items — картки з сервера (getHomeNews): по 3 найновіші загалом і в кожному розділі, від нових до старих
export default function FilterNews({ locale, items: allNews = [] }) {
  const [nameButton, setNameButton] = useState(ALL_SECTION.name);

  // Якщо новин немає після завантаження
  if (allNews.length === 0) {
    return <h3 className="text-center">Вибачте, новини не знайдені</h3>;
  }

  const currentNews = (
    nameButton === ALL_SECTION.name
      ? allNews
      : allNews.filter(el => el.sections.includes(nameButton))
  ).slice(0, 3);

  return (
    <div className="relative z-[7]">
      <div className="w-fit flex flex-col md:flex-row mx-auto mb-6">
        {SECTIONS.map(({ slug, name }) => (
          <button
            type="button"
            className={`w-full md:w-fit px-6 py-3 xl:px-10 xl:py-3 md:pt-0 md:pb-4 text-lg transition border-solid border-b-2 hover:text-red ${
              name === nameButton
                ? "text-red border-red"
                : "text-bgBlack border-main border-opacity-20 hover:border-red/40"
            }`}
            aria-pressed={name === nameButton}
            onClick={() => setNameButton(name)}
            key={slug}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="min-h-[400px]">
        {currentNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-y-5 gap-x-10">
            {currentNews.map(el => (
              <BlogItem key={el._id} item={el} section={"home"} locale={locale} part={"novyny"} />
            ))}
          </div>
        ) : (
          <h3 className="text-center">Вибачте, по Вашому запиту нічого не знайдено</h3>
        )}
      </div>

      <LinkButton
        view={"transparent"}
        goTo={"/novyny"}
        locale={locale}
        goToPage
        icon
        style={
          "border border-red mt-9 mx-auto relative z-[7] py-[15px] px-[33px] rounded-full w-fit uppercase flex items-center justify-between gap-x-5 text-[14px] font-bold"
        }
      >
        Всі новини
      </LinkButton>
    </div>
  );
}
