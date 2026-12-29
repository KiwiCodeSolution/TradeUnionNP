"use client";

import Script from "next/script";
import { GA_ID } from "@/constants/consent";

export default function Analytics({ nonce }) {
  return (
    <>
      {/* Google tag (gtag.js) */}
      <Script
        nonce={nonce}
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
      ></Script>
      <Script id="gtag-init" nonce={nonce} strategy="afterInteractive">
        {` window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', '${GA_ID}', { page_path: window.location.pathname });`}
      </Script>
    </>
  );
}
