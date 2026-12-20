"use client";

import Script from "next/script";

export default function Analytics({ nonce }) {
  return (
    <>
      {/* Google tag (gtag.js) */}
      <Script
        nonce={nonce}
        strategy="afterInteractive"
        src="https://www.googletagmanager.com/gtag/js?id=G-YHGB59KBZD"
      ></Script>
      <Script id="gtag-init" nonce={nonce} strategy="afterInteractive">
        {` window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-YHGB59KBZD', { page_path: window.location.pathname });`}
      </Script>
    </>
  );
}
