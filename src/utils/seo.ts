export const SITE_URL = "https://profspilka.org";

export const LOCALES = ["uk", "en"] as const;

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
