import { getLocale } from "next-intl/server";
import { getCurrentTranslations } from "./utils/getCurrentTranslations";
import { HomeSection } from "./components/PageSections/HomeSection/HomeSection";
import { AboutSection } from "./components/PageSections/AboutSection/AboutSection";
import { ExperiencesSection } from "./components/PageSections/ExperiencesSection/ExperiencesSection";
import { ContactSection } from "./components/PageSections/ContactSection/ContactSection";
import BlogSection from "./components/PageSections/BlogSection/BlogSection";
import { fetchStaticData } from "./fetchStaticData";
import { DEFAULT_LOCALE, isLocale } from "@/lib/site";
import { buildStructuredData, serializeJsonLd } from "@/lib/structuredData";

export default async function Page() {
  const requested = await getLocale();
  const locale = isLocale(requested) ? requested : DEFAULT_LOCALE;
  const translations = await getCurrentTranslations(locale);
  const blogPosts = await fetchStaticData.blogPosts();

  return (
    <>
      <script
        type="application/ld+json"
        // serializeJsonLd escapes "<" so data can never close the <script> tag (Next.js JSON-LD docs).
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildStructuredData(locale, translations)) }}
      />

      <HomeSection translations={translations.Main.Home} />

      <AboutSection translations={translations.Main.About} />

      <ExperiencesSection translations={translations.Main.Experiences} />

      <ContactSection translations={translations.Main.Contacts} />

      {/* Imported directly (not next/dynamic) so the posts are in the HTML in place, not streamed hidden behind "Loading..." */}
      <BlogSection blogPosts={blogPosts} translations={translations.Main.Blog} />
    </>
  );
}
