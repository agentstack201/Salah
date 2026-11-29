import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(`https://${site.domain}`),
  title: { default: `${site.nameAr} | منصة التدريب التعاوني في السعودية`, template: `%s | ${site.nameAr}` },
  description: site.description,
  keywords: ["تدريب تعاوني", "تدريب صيفي", "فرص تدريبية", "السعودية", "طلاب", "شركات", "خريجين"],
  openGraph: { title: site.nameAr, description: site.description, locale: "ar_SA", type: "website", images: ["/media/poster.jpg"] },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#071426" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Almarai:wght@300;400;700;800&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
