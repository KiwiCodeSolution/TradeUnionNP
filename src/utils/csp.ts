import { BaseURL } from "@/constants/BaseUrl";

// Бек на іншому походженні лише локально; на проді це той самий домен, що й 'self'
const API_ORIGIN = new URL(BaseURL).origin;
export const CSP_REPORT_URL = `${BaseURL}csp-report`;
export const CSP_REPORT_GROUP = "csp";

const GOOGLE = [
  "https://*.google-analytics.com",
  // GA шле дані й на домен без піддомену, маска його не покриває
  "https://analytics.google.com",
  "https://*.analytics.google.com",
  "https://*.googletagmanager.com",
];
const TURNSTILE = "https://challenges.cloudflare.com";
const TINYMCE = "https://*.tiny.cloud";

// Політика для Content-Security-Policy-Report-Only: нічого не блокує, лише звітує
export function buildCsp(nonce: string, isAdmin: boolean): string {
  const tiny = isAdmin ? [TINYMCE] : [];
  // у dev-режимі Next виконує код через eval
  const devEval = process.env.NODE_ENV === "development" ? ["'unsafe-eval'"] : [];

  const directives: [string, string[]][] = [
    ["default-src", ["'self'"]],
    [
      "script-src",
      [
        "'self'",
        `'nonce-${nonce}'`,
        "'strict-dynamic'",
        "https://*.googletagmanager.com",
        TURNSTILE,
        ...tiny,
        ...devEval,
      ],
    ],
    ["style-src", ["'self'", "'unsafe-inline'", ...tiny]],
    ["img-src", ["'self'", "data:", "blob:", "https:", API_ORIGIN]],
    ["font-src", ["'self'", "data:", ...tiny]],
    ["connect-src", ["'self'", API_ORIGIN, ...GOOGLE, TURNSTILE, ...tiny]],
    ["frame-src", ["https://www.youtube.com", "https://www.youtube-nocookie.com", TURNSTILE]],
    ["object-src", ["'none'"]],
    ["base-uri", ["'self'"]],
    ["form-action", ["'self'"]],
    ["frame-ancestors", ["'self'"]],
    // report-uri — для старіших браузерів, report-to — для нових
    ["report-uri", [CSP_REPORT_URL]],
    ["report-to", [CSP_REPORT_GROUP]],
  ];

  return directives.map(([name, values]) => `${name} ${[...new Set(values)].join(" ")}`).join("; ");
}
