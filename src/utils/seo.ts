export const SITE_URL = "https://profspilka.org";

export const LOCALES = ["uk", "en"] as const;

// Текст для meta description: без зайвих пробілів, до ~160 символів, обрізаний по слову.
export function metaDescription(text: unknown, max = 160): string {
  const clean = String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : cut.length)}…`;
}

// Canonical і hreflang сторінки, що має обидві мовні версії. path — без локалі: "" (головна) або "/novyny".
// Відносні шляхи Next доповнює з metadataBase у (client)/layout.
export function pageAlternates(locale: string, path: string) {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      uk: `/uk${path}`,
      en: `/en${path}`,
      "x-default": `/uk${path}`,
    },
  };
}
