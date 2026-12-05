import HeroAbout from "@/images/about/about_hero.svg";
import Image from "next/image";

// Ілюстрація — файлом, а не інлайн-SVG (було ~65 КБ у HTML і ще раз у RSC-даних).
// object-contain повторює поведінку SVG (preserveAspectRatio meet) при фіксованій висоті на мобілці.
const HeroAboutPageImage = () => {
  return (
    <Image
      src={HeroAbout}
      alt=""
      priority
      className="h-48 xs:h-102 sm:h-auto w-full object-contain"
    />
  );
};

export default HeroAboutPageImage;
