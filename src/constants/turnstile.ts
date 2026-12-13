// Публічний site key віджета Cloudflare Turnstile (hostnames: profspilka.org, www.profspilka.org).
export const TURNSTILE_SITE_KEY = "0x4AAAAAAGZtjXLZvr5J4M9l";

// Тестовий ключ Cloudflare: віджет завжди проходить. Прод-ключ на localhost не працює,
// тому локально використовуємо тестовий (бек при цьому має тестовий секрет 1x…AA).
export const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";

export const getTurnstileSiteKey = (): string =>
  ["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? TURNSTILE_TEST_SITE_KEY
    : TURNSTILE_SITE_KEY;
