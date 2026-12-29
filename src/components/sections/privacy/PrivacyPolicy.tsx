import type { ReactNode } from "react";
import BaseSection from "@/components/BaseSection";
import Title from "@/components/Title";
import Wrapper from "@/components/Wrapper";
import privacy from "@/data/privacy.json";

type Table = { head: string[]; rows: string[][] };
type Block = [string, string | string[] | Table];

// **жирний**, посилання та пошта — єдина розмітка, яка є в тексті Політики
const INLINE = /(\*\*[^*]+\*\*|https?:\/\/[^\s,)]+|[\w.-]+@[\w-]+\.[a-z]+)/g;

const linkStyle = "text-[#1155CC] underline underline-offset-1 break-all";

const rich = (text: string): ReactNode[] =>
  text.split(INLINE).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{rich(part.slice(2, -2))}</strong>;
    if (part.startsWith("http"))
      return (
        <a key={i} href={part} className={linkStyle}>
          {part}
        </a>
      );
    if (/^[\w.-]+@[\w-]+\.[a-z]+$/.test(part))
      return (
        <a key={i} href={`mailto:${part}`} className={linkStyle}>
          {part}
        </a>
      );
    return part;
  });

const renderBlock = ([type, content]: Block, key: number) => {
  switch (type) {
    case "h2":
      return (
        <h2 key={key} className="text-xl font-bold mt-6">
          {content as string}
        </h2>
      );
    case "h3":
      return (
        <h3 key={key} className="font-bold">
          {content as string}
        </h3>
      );
    case "ul":
      return (
        <ul key={key} className="list-disc pl-6 flex flex-col gap-y-1">
          {(content as string[]).map(item => (
            <li key={item}>{rich(item)}</li>
          ))}
        </ul>
      );
    case "table": {
      const { head, rows } = content as Table;
      return (
        <div key={key} className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-[15px]">
            <thead>
              <tr>
                {head.map(cell => (
                  <th key={cell} scope="col" className="border border-liteGrey/40 p-3">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row[0]}>
                  {row.map((cell, i) => (
                    <td key={i} className="border border-liteGrey/40 p-3 align-top">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    default:
      return <p key={key}>{rich(content as string)}</p>;
  }
};

const PrivacyPolicy = ({ locale }: { locale: string }) => {
  const { title, subtitle, updated, blocks } = privacy[locale === "en" ? "en" : "uk"];

  return (
    <BaseSection style={""}>
      <Wrapper styles={""}>
        <div className="py-10 flex flex-col gap-y-3 text-base text-main">
          <Title tag={"h1"} styles={""} look={"h2"}>
            {title}
          </Title>
          <p className="text-lg font-semibold">{subtitle}</p>
          <p className="text-[15px] text-grey">{updated}</p>
          {(blocks as unknown as Block[]).map(renderBlock)}
        </div>
      </Wrapper>
    </BaseSection>
  );
};

export default PrivacyPolicy;
