"use client";

import { Archive, ArrowNews, Edit, Timer, Trash, Views } from "@/components/icons/IconsComponents";
import Image from "next/image";
import NoImage from "@/images/No_Image.jpg";
import { useEffect, useState } from "react";
import { Link } from "@/navigation";
import { extractFirstImage } from "@/utils/extractFirstImage";
import { BaseURLImage } from "@/constants/BaseUrl";
import { PHOTO_SECTIONS, sectionByName } from "@/constants/news_sections";
import { listPath } from "@/utils/listParams";

// Дата в київському часі — однаково на сервері (UTC) і в браузері, без розбіжності при гідрації.
const kyivDateParts = value => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Kyiv",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date(value));
  const get = type => Number(parts.find(p => p.type === type)?.value);
  return { year: get("year"), month: get("month") - 1, day: get("day") };
};

const NewsItem = ({
  item,
  section = "",
  onToggleArchive = undefined,
  onDelete = undefined,
  part,
  locale = undefined,
}) => {
  const hasCover = "cover" in item; // картка зі списку (services/newsApi): без тексту, обкладинка готова
  const imageItemLink = hasCover ? item.cover : extractFirstImage(item.content);
  const filteredSrc = item.previewImg === 'src="/preview/qwerty.jpeg"';
  const initialSrc =
    (!hasCover && item.previewImg && !filteredSrc && `${BaseURLImage}${item.previewImg}`) ||
    imageItemLink ||
    NoImage;
  const [imageSrc, setImageSrc] = useState(initialSrc);

  // адмінка оновлює item після редагування — тримаємо картинку в синхроні
  useEffect(() => {
    setImageSrc(initialSrc);
  }, [initialSrc]);

  const hasDate = item.publishDate && !Number.isNaN(Date.parse(item.publishDate));
  const date = hasDate ? kyivDateParts(item.publishDate) : null;

  const getMonthName = monthNumber => {
    const months = [
      "січ",
      "лют",
      "бер",
      "квіт",
      "трав",
      "черв",
      "лип",
      "серп",
      "вер",
      "жовт",
      "лист",
      "груд",
    ];
    return months[parseInt(monthNumber, 10)];
  };
  const today = new Date();

  return (
    <article
      className={`w-full flex gap-x-3 md:gap-x-6 items-start mx-auto pt-8 md:py-8 md:px-4 relative ${
        item.status === "created" ? "opacity-35" : ""
      } ${section === "admin" ? "h-[630px]" : "h-full"}`}
    >
      <div className="w-12 h-full flex flex-col gap-y-10">
        <div className="flex flex-col">
          <p className="text-[15px] text-center">{date?.year}</p>
          <p className="text-[15px] text-center border-grey border-y-[2px] py">
            {date && getMonthName(date.month)}
          </p>
          <p className="text-[15px] text-center">{date?.day}</p>
        </div>
        {/* кнопки керування записом: редагування, архівування, видалення */}
        {section === "admin" && (
          <div className="w-full flex flex-col gap-y-3 items-center justify-between">
            <div className="relative group w-full">
              <Link
                href={`/admin/${part === "photo" ? "photo-report" : "news"}/${item._id}`}
                aria-label="Редагування"
                className="outline outline-1 outline-red rounded-xl text-red text-base hover:bg-red hover:text-white font-medium w-full py-2 flex items-center justify-center"
              >
                <Edit className={"w-8 h-8"} />
              </Link>
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-black text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                Редагування
              </span>
            </div>

            <div className="relative group w-full">
              <button
                type="button"
                aria-label={item.status === "archived" ? "Деархівувати" : "Архівувати"}
                className="outline outline-1 outline-red rounded-xl text-red text-base hover:bg-red hover:text-white font-medium w-full py-2 flex items-center justify-center"
                onClick={() => onToggleArchive(item.slug, item.status)}
              >
                <Archive />
              </button>
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-black text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                Архівування
              </span>
            </div>

            <div className="relative group w-full">
              <button
                type="button"
                aria-label="Видалити"
                className="outline outline-1 outline-red rounded-xl text-red text-base hover:bg-red hover:text-white font-medium w-full py-2 flex items-center justify-center"
                onClick={() => onDelete(item.slug)}
              >
                <Trash />
              </button>
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-black text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                Видалення
              </span>
            </div>

            {new Date(item.publishDate) > today && (
              <div className="outline outline-1 outline-red rounded-xl text-red text-base font-medium w-full py-2 flex items-center justify-center">
                <Timer />
              </div>
            )}
          </div>
        )}
      </div>
      <div className="absolute top-0 left-[88px] flex items-center ">
        {item.sections.map(el => {
          const basePath = part === "photo" ? "/foto" : "/novyny";
          // на /foto є лише вкладки PHOTO_SECTIONS: інший розділ дав би 404
          const found = sectionByName(el);
          const section = part === "photo" && !PHOTO_SECTIONS.includes(found) ? undefined : found;
          const currentLink = section ? listPath(basePath, section) : basePath;
          return (
            <Link
              href={currentLink}
              className="tap-area mr-2 pr-2 border-r border-r-[#6366f1] last:border-none hover:underline hover:underline-offset-2 decoration-[#6366f1]"
              key={item._id + el}
            >
              <h3 className="text-[#6366f1] uppercase text-[15px] tracking-widest font-medium">
                {el}
              </h3>
            </Link>
          );
        })}
      </div>

      <Link
        href={`/${part === "photo" ? "foto" : "novyny"}/${item.slug}`}
        className="w-[calc(100%-48px-12px)] md:w-[calc(100%-48px-24px)] h-full hover:shadow-xl rounded-lg overflow-hidden relative"
        target="_blank"
        locale={locale}
      >
        <div className="rounded-lg h-64 overflow-hidden mb-4 relative">
          <Image
            className="w-full h-full object-cover object-top"
            src={imageSrc}
            width={293}
            height={256}
            alt={`фото до запису ${item.title}`}
            onError={() => setImageSrc(NoImage)}
          />
        </div>
        <div className="px-2 flex flex-col justify-between">
          {section === "admin" && (
            <div className="flex w-full h-fit gap-x-3 text-base text-main items-center mb-2">
              <Views /> {item.views}
            </div>
          )}

          <h2 className="text-liteGrey font-medium text-[22px] leading-[1.3] mb-3">{item.title}</h2>
          <p className="text-[15px] leading-[1.625] mb-7">{item.previewText}</p>
          <div className="absolute text-[#6366f1] flex items-center gap-x-1 left-2 bottom-0">
            <h3 className="text-[#6366f1] text-[15px] font-medium">Читати</h3>
            <ArrowNews />
          </div>
        </div>
      </Link>
    </article>
  );
};

export default NewsItem;
