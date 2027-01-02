import { describe, expect, it } from "vitest";
import en from "../../translations/en.json";
import pt from "../../translations/pt.json";
import robots, { AI_CRAWLERS } from "@/app/robots";
import sitemap from "@/app/sitemap";
import manifest from "@/app/manifest";
import { buildLlmsTxt } from "@/lib/llmsTxt";
import { PERSON_ID, WEBSITE_ID, buildStructuredData, serializeJsonLd } from "@/lib/structuredData";
import {
  CAREER_START,
  CERTIFICATIONS,
  PROFESSIONAL_START,
  SKILLS,
  SOCIAL_PROFILES,
  fillYears,
  isLocale,
  yearsSince,
} from "@/lib/site";

const locales = [
  { locale: "en", messages: en, ogLocale: "en_US", altOgLocale: "pt_BR", inLanguage: "en-US" },
  { locale: "pt", messages: pt, ogLocale: "pt_BR", altOgLocale: "en_US", inLanguage: "pt-BR" },
] as const;

const LANGUAGES = {
  en: "https://godinhojoao.com/en",
  pt: "https://godinhojoao.com/pt",
  "x-default": "https://godinhojoao.com/",
};

describe("site helpers", () => {
  it("fills both year placeholders from the current date", () => {
    const now = new Date("2026-06-15T12:00:00Z");
    expect(yearsSince(PROFESSIONAL_START, now)).toBe(5);
    expect(fillYears("{YEARS_DEVELOPING} / {YEARS_DEVELOPING_PROFESSIONALLY}", now)).toBe("7 / 5");
  });

  // Owner's rule (2027-01-01): full years since the start dates, always rounded down. Counting calendar years
  // made the hero jump from "7 years, 5 professionally" to "8, 6" at midnight on January 1st.
  it.each([
    ["2027-01-01T00:00:00Z", "7 / 5"],
    ["2027-02-24T23:59:59Z", "7 / 5"],
    ["2027-02-25T00:00:00Z", "8 / 5"],
    ["2027-05-31T23:59:59Z", "8 / 5"],
    ["2027-06-01T00:00:00Z", "8 / 6"],
  ])("counts full years rounded down on %s", (date, expected) => {
    expect(fillYears("{YEARS_DEVELOPING} / {YEARS_DEVELOPING_PROFESSIONALLY}", new Date(date))).toBe(expected);
  });

  it("starts counting on the first day of class at IFSul Bagé and at Field Control", () => {
    expect(CAREER_START.toISOString().slice(0, 10)).toBe("2019-02-25");
    expect(PROFESSIONAL_START.toISOString().slice(0, 10)).toBe("2021-06-01");
  });

  it("recognizes only the supported locales", () => {
    expect(["en", "pt", "es", "EN", ""].filter(isLocale)).toEqual(["en", "pt"]);
  });
});

describe.each(locales)("generateMetadata (/$locale)", ({ locale, messages, ogLocale, altOgLocale }) => {
  const load = async () => {
    const { generateMetadata } = await import("@/app/[locale]/layout");
    return generateMetadata({ params: Promise.resolve({ locale }) });
  };

  it("sets title, description, canonical URL and hreflang alternates", async () => {
    const metadata = await load();
    expect(metadata.metadataBase?.toString()).toBe("https://godinhojoao.com/");
    expect(metadata.title).toBe(messages.Metadata.title);
    expect(metadata.description).toBe(fillYears(messages.Metadata.description));
    expect(metadata.keywords).toBe(messages.Metadata.keywords);
    expect(metadata.alternates).toEqual({ canonical: `https://godinhojoao.com/${locale}`, languages: LANGUAGES });
  });

  it("allows indexing with large image previews and full snippets", async () => {
    expect((await load()).robots).toEqual({
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    });
  });

  it("describes the page for link previews (Open Graph + Twitter/X)", async () => {
    const metadata = await load();
    expect(metadata.openGraph).toMatchObject({
      type: "profile",
      url: `https://godinhojoao.com/${locale}`,
      siteName: "João Godinho",
      title: messages.Metadata.title,
      description: fillYears(messages.Metadata.description),
      locale: ogLocale,
      alternateLocale: [altOgLocale],
      username: "godinhojoao",
    });
    // Images come from the opengraph-image file convention; setting them here would override it.
    expect(metadata.openGraph).not.toHaveProperty("images");
    expect(metadata.twitter).toEqual({
      card: "summary_large_image",
      title: messages.Metadata.title,
      description: fillYears(messages.Metadata.description),
    });
    expect(metadata.authors).toEqual([{ name: "João Godinho", url: "https://godinhojoao.com/" }]);
  });

  it("gives the Open Graph image a localized alt text", async () => {
    const { generateImageMetadata, size, contentType } = await import("@/app/[locale]/opengraph-image");
    expect(size).toEqual({ width: 1200, height: 630 });
    expect(contentType).toBe("image/jpeg");
    await expect(generateImageMetadata({ params: Promise.resolve({ locale }) })).resolves.toEqual([
      { id: "card", alt: messages.Metadata.ogImageAlt, size, contentType },
    ]);
  });
});

describe.each(locales)("structured data (/$locale)", ({ locale, messages, inLanguage }) => {
  const graph = buildStructuredData(locale, messages)["@graph"];
  const [website, page, person] = graph;

  it("links WebSite, ProfilePage and Person into one graph", () => {
    expect(graph.map((node) => node["@type"])).toEqual(["WebSite", "ProfilePage", "Person"]);
    expect(website).toMatchObject({ "@id": WEBSITE_ID, url: "https://godinhojoao.com/", publisher: { "@id": PERSON_ID } });
    expect(page).toMatchObject({
      "@id": `https://godinhojoao.com/${locale}#webpage`,
      url: `https://godinhojoao.com/${locale}`,
      inLanguage,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
    });
  });

  it("describes João with the same facts the page shows", () => {
    expect(person).toMatchObject({
      "@id": PERSON_ID,
      name: "João Godinho",
      jobTitle: messages.Metadata.jobTitle,
      email: "mailto:godinhojoao2003@gmail.com",
      image: { url: "https://godinhojoao.com/images/myself.jpeg", width: 800, height: 800 },
      worksFor: { name: messages.Main.Experiences.timelineData[0].companyName },
    });
    expect(person.alternateName).toContain("Joao Godinho");
    expect(person.sameAs).toEqual(Object.values(SOCIAL_PROFILES));
    expect(person.knowsAbout).toEqual(expect.arrayContaining(SKILLS.map((s) => s.name)));
    expect(person.hasCredential.map((c) => c.url)).toEqual(CERTIFICATIONS.map((c) => c.url));
    expect(person).not.toHaveProperty("makesOffer");
  });

  it("serializes to valid JSON that cannot break out of the <script> tag", () => {
    const json = serializeJsonLd({ text: "</script><script>alert(1)</script>", graph });
    expect(json).not.toContain("<");
    expect(JSON.parse(json).text).toBe("</script><script>alert(1)</script>");
  });
});

describe("robots.txt", () => {
  it("allows every crawler, names the AI crawlers and points to the sitemap", () => {
    const result = robots();
    expect(result.rules).toEqual([
      { userAgent: "*", allow: "/" },
      { userAgent: AI_CRAWLERS, allow: "/" },
    ]);
    expect(AI_CRAWLERS).toEqual(
      expect.arrayContaining(["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "Applebot-Extended"]),
    );
    expect(result.sitemap).toBe("https://godinhojoao.com/sitemap.xml");
    expect(JSON.stringify(result)).not.toMatch(/disallow/i);
  });
});

describe("sitemap.xml", () => {
  it("lists both locales with hreflang alternates and the profile photo", () => {
    const entries = sitemap();
    expect(entries.map((e) => e.url)).toEqual(["https://godinhojoao.com/en", "https://godinhojoao.com/pt"]);
    for (const entry of entries) {
      expect(entry.alternates).toEqual({ languages: LANGUAGES });
      expect(entry.images).toEqual(["https://godinhojoao.com/images/myself.jpeg"]);
      expect(entry.lastModified).toBeInstanceOf(Date);
    }
  });
});

describe("manifest.webmanifest", () => {
  it("names the site and ships installable icons", () => {
    const result = manifest();
    expect(result).toMatchObject({ short_name: "João Godinho", start_url: "/", theme_color: "#091a41" });
    expect(result.icons?.map((i) => i.sizes)).toEqual(["16x16 32x32 48x48", "192x192", "512x512", "180x180"]);
  });
});

describe("llms.txt", () => {
  const text = buildLlmsTxt(new Date("2026-06-15T12:00:00Z"));

  it("starts with an H1 and a one-paragraph summary (llmstxt.org format)", () => {
    const [h1, blank, summary] = text.split("\n");
    expect(h1).toBe(`# João Godinho: ${en.Metadata.jobTitle}`);
    expect(blank).toBe("");
    expect(summary).toBe(`> ${fillYears(en.Metadata.description, new Date("2026-06-15T12:00:00Z"))}`);
  });

  it("covers every job, certifications and contacts", () => {
    for (const job of en.Main.Experiences.timelineData) expect(text).toContain(`### ${job.title} at ${job.companyName} (${job.date})`);
    for (const certification of CERTIFICATIONS) expect(text).toContain(certification.url);
    for (const url of Object.values(SOCIAL_PROFILES)) expect(text).toContain(url);
    expect(text).toContain("godinhojoao2003@gmail.com");
    expect(text).toContain("https://godinhojoao.com/pt");
  });

  it("has no unreplaced placeholders or missing values", () => {
    expect(text).not.toMatch(/\{YEARS_|undefined|null|\[object/);
    expect(text).not.toMatch(/^- - /m);
  });
});
