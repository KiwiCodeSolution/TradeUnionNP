// Розділи новин і фотозвітів — єдине джерело. `name` — так розділ збережений у даних на беку
// (його ж вибирають у формі), `slug` — у посиланнях (?section=...).
export interface Section {
  slug: string;
  name: string;
}

export const SECTIONS: Section[] = [
  { slug: "vse", name: "Новини" }, // «усі» — без фільтра
  { slug: "zvitnist", name: "Звітність" },
  { slug: "interview", name: "Інтерв`ю" },
  { slug: "dozvilla", name: "Дозвілля" },
  { slug: "statta", name: "Стаття" },
];

export const ALL_SECTION = SECTIONS[0];
export const INTERVIEW_SECTION = SECTIONS[2];

export const SECTION_NAMES = SECTIONS.map(section => section.name);

// Розділи, за якими є фотозвіти (вкладки на /foto)
export const PHOTO_SECTIONS = SECTIONS.filter(section =>
  ["vse", "zvitnist", "dozvilla"].includes(section.slug)
);

export const sectionBySlug = (slug?: string | null) =>
  SECTIONS.find(section => section.slug === slug);

export const sectionByName = (name?: string | null) =>
  SECTIONS.find(section => section.name === name);
