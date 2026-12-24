import type { MetadataRoute } from "next";
import { LANGUAGE_ALTERNATES, LOCALES, PERSON, SITE_URL, localeUrl } from "@/lib/site";

/** One entry per locale, each listing every translation (hreflang) and the profile photo. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return LOCALES.map((locale) => ({
    url: localeUrl(locale),
    lastModified,
    changeFrequency: "weekly",
    priority: 1,
    alternates: { languages: LANGUAGE_ALTERNATES },
    images: [`${SITE_URL}${PERSON.photo.path}`],
  }));
}
