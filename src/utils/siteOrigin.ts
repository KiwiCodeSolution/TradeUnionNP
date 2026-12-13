// Бек збирає адресу обкладинки з BASE_URL. Якщо на сервері там лишився localhost,
// у списках немає картинок. Підставляємо адресу сайту (як це робив старий список).
// Зовнішні адреси не чіпаємо.
const LOCAL_ORIGIN = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?=\/)/;

export const withSiteOrigin = (url: string | null, siteOrigin: string): string | null =>
  url ? url.replace(LOCAL_ORIGIN, siteOrigin) : url;
