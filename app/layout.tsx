import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "EWLG — Международная логистика | Россия, СНГ, Европа, ОАЭ",
  description:
    "Комплексная логистика для стабильных поставок в Россию, страны СНГ,ОАЭ. Авто, авиа, ЖД и морские перевозки, таможенное оформление, складская обработка и агентские услуги. Главное направление закупок — Китай.",
  openGraph: {
    title: "EWLG — Международная логистика",
    description: "Комплексная логистика «под ключ»: перевозки, таможня, склад, ВЭД.",
    type: "website",
  },
  icons : {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className="relative min-h-screen antialiased">
        <div className="relative z-10">{children}</div>
        <Script id="yandex-metrika" strategy="afterInteractive">
          {`(function(m,e,t,r,i,k,a){
m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
m[i].l=1*new Date();
for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
})(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=113687505', 'ym');

ym(113687505, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});`}
        </Script>
        <noscript>
          <div>
            <img src="https://mc.yandex.ru/watch/113687505" style={{ position: "absolute", left: "-9999px" }} alt="" />
          </div>
        </noscript>
      </body>
    </html>
  );
}
