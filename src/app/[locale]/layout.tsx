import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Header } from "./components/Header/Header";
import { Footer } from "./components/Footer/Footer";
import { getCurrentTranslations } from "./utils/getCurrentTranslations";
import {
  DEFAULT_LOCALE,
  HTML_LANG,
  LANGUAGE_ALTERNATES,
  LOCALES,
  OG_LOCALE,
  PERSON,
  SITE_NAME,
  SITE_URL,
  THEME_COLOR,
  fillYears,
  isLocale,
  localeUrl,
} from "@/lib/site";

import "./globals.css";

// Prerender /en and /pt at build time (see `revalidate` in page.tsx). Any other first segment (/anything) is a
// real 404, not a redirect: Google treats missing URLs that redirect to the home page as soft 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  colorScheme: "light",
};

// Reads the JSON directly (not next-intl's `t()`): the description has a `{YEARS_…}` placeholder that
// next-intl would parse as an ICU argument.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: requested } = await params;
  const locale = isLocale(requested) ? requested : DEFAULT_LOCALE;
  const { Metadata: t } = await getCurrentTranslations(locale);
  const description = fillYears(t.description);
  const url = localeUrl(locale);

  return {
    metadataBase: new URL(SITE_URL),
    title: t.title,
    description,
    keywords: t.keywords,
    applicationName: SITE_NAME,
    authors: [{ name: PERSON.name, url: `${SITE_URL}/` }],
    creator: PERSON.name,
    publisher: PERSON.name,
    category: "technology",
    alternates: { canonical: url, languages: LANGUAGE_ALTERNATES },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    // og:image / twitter:image come from ./opengraph-image.tsx
    openGraph: {
      type: "profile",
      url,
      siteName: SITE_NAME,
      title: t.title,
      description,
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      firstName: PERSON.givenName,
      lastName: PERSON.familyName,
      username: PERSON.username,
    },
    twitter: { card: "summary_large_image", title: t.title, description },
    formatDetection: { telephone: false, address: false, email: false },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const currentTranslations = await getCurrentTranslations(locale);
  return (
    <html lang={HTML_LANG[locale]} className="scroll-smooth scroll-auto h-full">
      {/* No web font: globals.css sets `font-family: monospace` on <body>, so nothing extra to download. */}
      <body className="scroll-smooth h-full">
        <Header translations={currentTranslations.Header} locale={locale} />
        <main style={{ overflowX: "hidden" }}>{children}</main>
        <Footer translations={currentTranslations.Footer} />
      </body>
    </html>
  );
}
