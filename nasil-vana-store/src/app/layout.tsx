import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import localFont from "next/font/local";
import "./globals.css";
import { RevealObserver } from "@/components/site/reveal-observer";
import { brand } from "@/brand";

const serif = localFont({
  src: [
    { path: "../fonts/dm-serif-display-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../fonts/dm-serif-display-latin-400-italic.woff2", style: "italic", weight: "400" },
  ],
  variable: "--font-serif-display",
  display: "swap",
  fallback: ["Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});

const jost = localFont({
  src: [{ path: "../fonts/jost-latin-wght-normal.woff2", style: "normal", weight: "300 700" }],
  variable: "--font-jost",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
  adjustFontFallback: "Arial",
});

const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: brand.seoTitle, template: `%s · ${brand.name}` },
  description: brand.seoDescription,
  applicationName: brand.name,
  icons: { icon: [{ url: brand.assets.icon, type: "image/svg+xml" }], apple: [{ url: brand.assets.appleIcon, sizes: "180x180" }] },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: brand.name,
    images: [{ url: brand.assets.og, width: 1200, height: 630, alt: brand.name }],
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false, email: false, address: false },
  manifest: "/manifest.webmanifest",
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export const viewport: Viewport = {
  themeColor: brand.theme.paper,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** Executa antes da pintura: decide se a abertura com o monograma aparece (1× por sessão). */
const introScript = `try{var d=document.documentElement;d.classList.remove('no-js');if(sessionStorage.getItem('nv_intro')||matchMedia('(prefers-reduced-motion: reduce)').matches||/bot|lighthouse|crawler|spider/i.test(navigator.userAgent)){d.classList.add('intro-seen')}else{sessionStorage.setItem('nv_intro','1')}}catch(e){document.documentElement.classList.add('intro-seen')}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" data-brand={brand.id} className={`no-js ${serif.variable} ${jost.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="min-h-dvh bg-paper text-ink">
        {children}
        <Suspense fallback={null}>
          <RevealObserver />
        </Suspense>
      </body>
    </html>
  );
}
