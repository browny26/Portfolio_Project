import Backdrop from "@/components/Backdrop";
import BootScript from "@/components/BootScript";
import Header from "@/components/Header";
import Loader from "@/components/Loader";
import { PageTransition } from "@/components/PageTransition";
import SmoothScroll from "@/components/SmoothScroll";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/i18n/metadata";
import { I18nProvider } from "@/i18n/provider";
import { siteUrl } from "@/site";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import "../globals.css";

const switzer = localFont({
  src: "../../fonts/Switzer-Variable.woff2",
  variable: "--font-switzer",
  weight: "100 900",
});

const azeret = localFont({
  src: "../../fonts/AzeretMono-Variable.woff2",
  variable: "--font-azeret",
  weight: "100 900",
});

/** The logo and the brush words. */
const kalam = localFont({
  src: "../../fonts/Kalam-Bold.woff2",
  variable: "--font-kalam",
  weight: "700",
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getDictionary(lang);

  return {
    // metadataBase is what turns the relative `alternates.canonical` and the
    // `/opengraph-image` OG image into full absolute URLs — crawlers and
    // social-preview bots reject anything relative.
    metadataBase: siteUrl,
    keywords: t.meta.keywords,
    authors: [{ name: "Luisa Cerin Ogbeiwi" }],
    creator: "Luisa Cerin Ogbeiwi",
    // Let Google show large image previews and full-length snippets.
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    // Search Console's HTML-tag verification, if the domain isn't verified by DNS.
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    },
    ...pageMetadata({
      lang,
      title: t.meta.title,
      description: t.meta.description,
    }),
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);

  return (
    // The boot script marks <html> before React arrives, hence the suppression.
    <html
      lang={lang}
      className={`${switzer.variable} ${azeret.variable} ${kalam.variable}`}
      suppressHydrationWarning
    >
      <head>
        <BootScript />
      </head>
      <body>
        <I18nProvider lang={lang} dictionary={dictionary}>
          <SmoothScroll>
            <PageTransition>
              <Backdrop />
              <Header />
              <Loader />
              <div id="page">{children}</div>
            </PageTransition>
          </SmoothScroll>
        </I18nProvider>
        {/* Page views and Core Web Vitals, collected only on Vercel deployments. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
