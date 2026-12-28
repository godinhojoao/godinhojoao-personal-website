import { getCurrentTranslations } from "./utils/getCurrentTranslations";
import { HomeSection } from "./components/PageSections/HomeSection/HomeSection";
import { AboutSection } from "./components/PageSections/AboutSection/AboutSection";
import { ExperiencesSection } from "./components/PageSections/ExperiencesSection/ExperiencesSection";
import { ContactSection } from "./components/PageSections/ContactSection/ContactSection";
import BlogSection from "./components/PageSections/BlogSection/BlogSection";
import { RevealOnScroll } from "./components/RevealOnScroll/RevealOnScroll";
import { PampaDefs } from "./components/Pampa/Pampa";
import { fetchStaticData } from "./fetchStaticData";
import { DEFAULT_LOCALE, isLocale } from "@/lib/site";
import { buildStructuredData, serializeJsonLd } from "@/lib/structuredData";

// Static HTML, regenerated in the background at most every 30s (the dev.to cache time, see fetchStaticData).
// Visitors get the page straight from the CDN instead of waiting for a server render. The locale comes from
// the route params (not next-intl's getLocale(), which reads request headers and would make the page dynamic).
export const revalidate = 30;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: requested } = await params;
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

      {/* Shapes reused by every pampa drawing on the page (grass, umbu, stars) */}
      <PampaDefs />

      <HomeSection translations={translations.Main.Home} />

      <AboutSection translations={translations.Main.About} />

      <ExperiencesSection translations={translations.Main.Experiences} />

      <ContactSection translations={translations.Main.Contacts} />

      {/* Imported directly (not next/dynamic) so the posts are in the HTML in place, not streamed hidden behind "Loading..." */}
      <BlogSection blogPosts={blogPosts} translations={translations.Main.Blog} />

      <RevealOnScroll />
    </>
  );
}
