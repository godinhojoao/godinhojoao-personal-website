/**
 * Single source of truth for the facts the site publishes about João: URLs, profiles, skills and
 * certifications. Components, metadata, JSON-LD, the sitemap and /llms.txt all read from here, so
 * search engines and AI crawlers always see the same information as visitors.
 */

export const SITE_URL = "https://godinhojoao.com";
export const SITE_NAME = "João Godinho";
/** Navy of the hero and header; browser UI color and app background. */
export const THEME_COLOR = "#091a41";

export const LOCALES = ["en", "pt"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const isLocale = (value: string): value is Locale => (LOCALES as readonly string[]).includes(value);

/** BCP 47 tags for `<html lang>` and JSON-LD `inLanguage`: the language the content is written in. */
export const HTML_LANG: Record<Locale, string> = { en: "en-US", pt: "pt-BR" };
/** Open Graph wants underscores (`og:locale`). */
export const OG_LOCALE: Record<Locale, string> = { en: "en_US", pt: "pt_BR" };

export const localeUrl = (locale: Locale) => `${SITE_URL}/${locale}`;

/**
 * `hreflang` map shared by `<head>` and the sitemap: who each page is *for*. Language-only codes target
 * every English / Portuguese speaker (not just the US / Brazil). `/` redirects to the visitor's language,
 * which is what x-default is for.
 */
export const LANGUAGE_ALTERNATES: Record<string, string> = {
  en: localeUrl("en"),
  pt: localeUrl("pt"),
  "x-default": `${SITE_URL}/`,
};

// The hero's "{YEARS_DEVELOPING} years, {YEARS_DEVELOPING_PROFESSIONALLY} of them professionally" counts full years
// since these dates, always rounded down (owner's rule, 2027-01-01). Coding: first day of class at IFSul Bagé
// (Informatics Technician, 2019 calendar). Professional: the Field Control internship (Jun 2021).
export const CAREER_START = new Date(Date.UTC(2019, 1, 25));
export const PROFESSIONAL_START = new Date(Date.UTC(2021, 5, 1));
export const CAREER_START_YEAR = CAREER_START.getUTCFullYear();
export const PROFESSIONAL_START_YEAR = PROFESSIONAL_START.getUTCFullYear();

/** Full years between `start` and `now` (UTC), rounded down. */
export function yearsSince(start: Date, now = new Date()) {
  const years = now.getUTCFullYear() - start.getUTCFullYear();
  const beforeAnniversary =
    now.getUTCMonth() < start.getUTCMonth() ||
    (now.getUTCMonth() === start.getUTCMonth() && now.getUTCDate() < start.getUTCDate());
  return beforeAnniversary ? years - 1 : years;
}

export const PERSON = {
  name: "João Godinho",
  fullName: "João Godinho Jardim",
  givenName: "João",
  familyName: "Godinho Jardim",
  username: "godinhojoao",
  email: "godinhojoao2003@gmail.com",
  photo: { path: "/images/myself.jpeg", width: 800, height: 800 },
  address: { locality: "Bagé", region: "RS", country: "BR" },
} as const;

export const SOCIAL_PROFILES = {
  github: "https://github.com/godinhojoao",
  linkedin: "https://www.linkedin.com/in/joaogodinhoo/",
  devto: "https://dev.to/godinhojoao",
} as const;

export const EMAIL_URL = `mailto:${PERSON.email}`;

export type Skill = { name: string; url: string; icon: string };

/** Shown in the skills slider (in this order) and listed as `knowsAbout`. */
export const SKILLS: Skill[] = [
  { name: "NestJS", url: "https://nestjs.com/", icon: "/icons/technologies/nestjs.svg" },
  { name: "Node.js", url: "https://nodejs.org/", icon: "/icons/technologies/node.svg" },
  { name: "MongoDB", url: "https://www.mongodb.com/", icon: "/icons/technologies/mongodb.svg" },
  { name: "PostgreSQL", url: "https://www.postgresql.org/", icon: "/icons/technologies/postgresql.svg" },
  { name: "TypeScript", url: "https://www.typescriptlang.org/", icon: "/icons/technologies/typescript.svg" },
  { name: "GraphQL", url: "https://graphql.org/", icon: "/icons/technologies/graphql.svg" },
  { name: "AWS", url: "https://aws.amazon.com/", icon: "/icons/technologies/aws.svg" },
  { name: "React", url: "https://react.dev/", icon: "/icons/technologies/react.svg" },
  { name: "Angular", url: "https://angular.dev/", icon: "/icons/technologies/angular.svg" },
  { name: "Next.js", url: "https://nextjs.org/", icon: "/icons/technologies/next.svg" },
  { name: "Jest", url: "https://jestjs.io/", icon: "/icons/technologies/jest.svg" },
];

/** Technologies and topics from the experience timeline that aren't in the slider. */
export const OTHER_EXPERTISE = [
  "JavaScript",
  "Full stack web development",
  "REST APIs",
  "MySQL",
  "Redis",
  "Microsoft Azure",
  "Azure DevOps",
  "AWS Lambda",
  "Amazon SQS",
  "CI/CD",
  "Cloud cost optimization",
  "Automated testing",
  "Cypress",
  "Linux automation",
  "Software architecture",
];

// Most relevant first: the hands-on Node.js exam (main stack), then the foundational AWS one.
export const CERTIFICATIONS = [
  {
    name: "JSNAD: OpenJS Node.js Application Developer",
    issuer: "OpenJS Foundation",
    url: "https://www.credly.com/badges/6be9cd6f-30c3-424c-812a-bf95defcc630/public_url",
  },
  {
    name: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services",
    url: "https://www.credly.com/badges/b6b00431-de89-4002-8f95-3931e7aa35af/public_url",
  },
] as const;

export const EDUCATION = {
  computerScience: { name: "UFPel - Universidade Federal de Pelotas", url: "https://portal.ufpel.edu.br/" },
  informaticsTechnician: {
    name: "IFSul - Instituto Federal Sul-rio-grandense Campus Bagé",
    url: "http://www.bage.ifsul.edu.br/",
  },
  academicJourneyCertificate:
    "https://www.even3.com.br/documentos/imprimir?i=28971505.08978340.8607986.8.81456363814870389341898&cc=CC48F013-0789-4171-B501-8044D1E95B46",
  // Alerta Animal, UFPel's wildlife roadkill app, linked under the academic journey item
  alertaAnimal: {
    googlePlay: "https://play.google.com/store/apps/details?id=br.com.alerta.animal.rs",
    appStore: "https://apps.apple.com/app/alerta-animal/id6747390052",
    article:
      "https://ccs2.ufpel.edu.br/wp/2026/09/25/alerta-animal-aplicativo-desenvolvido-na-ufpel-contribui-para-a-reducao-de-acidentes-em-rodovias/",
  },
} as const;

/** Replaces the `{YEARS_DEVELOPING}` / `{YEARS_DEVELOPING_PROFESSIONALLY}` placeholders used in the copy. */
export function fillYears(text: string, now = new Date()) {
  return text
    .replaceAll("{YEARS_DEVELOPING_PROFESSIONALLY}", String(yearsSince(PROFESSIONAL_START, now)))
    .replaceAll("{YEARS_DEVELOPING}", String(yearsSince(CAREER_START, now)));
}
