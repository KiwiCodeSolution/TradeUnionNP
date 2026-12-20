import { withAuth } from "next-auth/middleware";
import { getToken } from "next-auth/jwt";
import createIntlMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { buildCsp, CSP_REPORT_GROUP, CSP_REPORT_URL } from "@/utils/csp";

const locales = ["uk", "en"];

const intlMiddleware = createIntlMiddleware({
  locales,
  defaultLocale: "uk",
});

// усі сторінки адмінки: /admin, /uk/admin, /en/admin/news/... (з локаллю або без)
const protectedPathnameRegex = new RegExp(`^(/(${locales.join("|")}))?/admin(/|$)`, "i");

const authMiddleware = withAuth(req => intlMiddleware(req), {
  callbacks: {
    authorized: async ({ req }) => {
      // Назва cookie залежить від NEXTAUTH_URL: за https це __Secure-next-auth.session-token,
      // за http — next-auth.session-token. Пробуємо обидві, підпис перевіряється секретом.
      const secret = process.env.NEXTAUTH_SECRET;
      const token =
        (await getToken({ req, secret, secureCookie: true })) ??
        (await getToken({ req, secret, secureCookie: false }));

      if (!token || !token.user) return false;

      const currentTime = Math.floor(Date.now() / 1000);

      if (typeof token.exp === "number" && token.exp < currentTime) {
        return false;
      }

      return true;
    },
  },
  pages: {
    signIn: "/signin",
  },
});

const adminPagesRegex = new RegExp(`^(/(${locales.join("|")}))?/(admin|signin)(/|$)`, "i");
const CSP_HEADER = "Content-Security-Policy-Report-Only";

function route(req: NextRequest) {
  if (protectedPathnameRegex.test(req.nextUrl.pathname)) {
    // withAuth очікує NextRequestWithAuth; сам додає токен під час виклику
    return (authMiddleware as unknown as (req: NextRequest) => Response | Promise<Response>)(req);
  }
  return intlMiddleware(req);
}

export default async function middleware(req: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const csp = buildCsp(nonce, adminPagesRegex.test(req.nextUrl.pathname));
  // next-intl передає заголовки запиту далі: з політики Next бере nonce для своїх скриптів,
  // x-nonce читає layout для скриптів аналітики
  req.headers.set("x-nonce", nonce);
  req.headers.set(CSP_HEADER, csp);

  const res = await route(req);
  res.headers.set(CSP_HEADER, csp);
  res.headers.set("Reporting-Endpoints", `${CSP_REPORT_GROUP}="${CSP_REPORT_URL}"`);
  return res;
}

export const config = {
  matcher: [
    "/((?!api|_next|favicon.ico|.*\\.(?:png|jpg|svg|webp)$|robots.txt|sitemap.xml|\\.well-known).*)",
  ],
};
