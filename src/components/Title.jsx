import { inter } from "@/app/[locale]/(client)/fonts";

const LOOKS = {
  h1: "text-[36px] md:text-5xl leading-[1.2] md:leading-[1.25] font-extrabold",
  h2: "text-[34px] md:text-[46px] leading-[1.2] font-extrabold",
  h3: "text-4xl",
  h4: "text-3xl font-extrabold",
};

// tag — семантика (рівень заголовка), look — вигляд; за замовчуванням вигляд відповідає тегу.
// Напр. головний заголовок сторінки в стилі h2: <Title tag="h1" look="h2">.
const Title = ({ children, styles, tag, look }) => {
  const Tag = ["h1", "h2", "h3"].includes(tag) ? tag : "h4";
  const style = LOOKS[look] ?? LOOKS[Tag];

  return (
    <Tag className={`${styles || ""} ${inter.className} ${style}`}>
      {children}
      {Tag === "h3" ? " " : null}
    </Tag>
  );
};

export default Title;
