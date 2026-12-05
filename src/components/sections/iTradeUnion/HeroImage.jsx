import ITradeHero from "@/images/i-trade/hero.svg";
import Image from "next/image";

// Ілюстрація — файлом, а не інлайн-SVG (було ~124 КБ у HTML і ще раз у RSC-даних).
// Висоту задає контейнер, ширина — з пропорцій.
const HeroImage = ({ className = "" }) => {
  return <Image src={ITradeHero} alt="" priority className={`h-full w-auto ${className}`} />;
};

export default HeroImage;
