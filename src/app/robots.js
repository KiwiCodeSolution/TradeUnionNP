import { SITE_URL } from "@/utils/seo";

// службові маршрути — з локаллю й без (middleware додає /uk)
const PRIVATE = [
  "/admin",
  "/signin",
  "/forgot-password",
  "/reset-password",
  "/subscription",
].flatMap(path => [path, `/uk${path}`, `/en${path}`]);

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [...PRIVATE, "/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
