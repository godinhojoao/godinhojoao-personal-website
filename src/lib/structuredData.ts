import type en from "../../translations/en.json";
import {
  CERTIFICATIONS,
  EDUCATION,
  HTML_LANG,
  LOCALES,
  OTHER_EXPERTISE,
  PERSON,
  SITE_NAME,
  SITE_URL,
  SKILLS,
  SOCIAL_PROFILES,
  fillYears,
  localeUrl,
  type Locale,
} from "./site";

type Messages = typeof en;

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/**
 * schema.org graph for one locale: WebSite + ProfilePage + Person (+ the services offered).
 * Google uses ProfilePage/Person for rich results and the knowledge panel, and AI search engines use it
 * to answer "who is João Godinho / who can build X". Every fact here also appears on the page.
 */
export function buildStructuredData(locale: Locale, messages: Messages) {
  const pageUrl = localeUrl(locale);
  const inLanguage = HTML_LANG[locale];
  const description = fillYears(messages.Metadata.description);
  const currentJob = messages.Main.Experiences.timelineData[0];

  const person = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON.name,
    alternateName: [PERSON.fullName, "Joao Godinho", "Joao Godinho Jardim", PERSON.username],
    givenName: PERSON.givenName,
    familyName: PERSON.familyName,
    url: `${SITE_URL}/`,
    mainEntityOfPage: pageUrl,
    image: {
      "@type": "ImageObject",
      url: `${SITE_URL}${PERSON.photo.path}`,
      width: PERSON.photo.width,
      height: PERSON.photo.height,
      caption: messages.Main.About.photoAltText,
    },
    email: `mailto:${PERSON.email}`,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "business inquiries",
      email: PERSON.email,
      url: `${pageUrl}#contacts`,
      availableLanguage: ["Portuguese", "English"],
    },
    jobTitle: messages.Metadata.jobTitle,
    description,
    nationality: { "@type": "Country", name: "Brazil" },
    address: {
      "@type": "PostalAddress",
      addressLocality: PERSON.address.locality,
      addressRegion: PERSON.address.region,
      addressCountry: PERSON.address.country,
    },
    knowsLanguage: [
      { "@type": "Language", name: "Portuguese", alternateName: "pt" },
      { "@type": "Language", name: "English", alternateName: "en" },
    ],
    knowsAbout: [...SKILLS.map((skill) => skill.name), ...OTHER_EXPERTISE],
    hasOccupation: {
      "@type": "Occupation",
      name: messages.Metadata.jobTitle,
      occupationLocation: { "@type": "Country", name: "Brazil" },
      skills: SKILLS.map((skill) => skill.name).join(", "),
    },
    worksFor: {
      "@type": "Organization",
      name: currentJob.companyName,
      url: currentJob.titleHref,
    },
    alumniOf: {
      "@type": "EducationalOrganization",
      name: EDUCATION.informaticsTechnician.name,
      url: EDUCATION.informaticsTechnician.url,
    },
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: EDUCATION.computerScience.name,
      url: EDUCATION.computerScience.url,
    },
    hasCredential: CERTIFICATIONS.map((certification) => ({
      "@type": "EducationalOccupationalCredential",
      name: certification.name,
      credentialCategory: "certification",
      url: certification.url,
      recognizedBy: { "@type": "Organization", name: certification.issuer },
    })),
    makesOffer: messages.Main.About.services.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.title,
        description: service.description,
        provider: { "@id": PERSON_ID },
        areaServed: "Worldwide",
      },
    })),
    sameAs: Object.values(SOCIAL_PROFILES),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: PERSON.username,
        description,
        inLanguage: LOCALES.map((l) => HTML_LANG[l]),
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: messages.Metadata.title,
        description,
        inLanguage,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": PERSON_ID },
        mainEntity: { "@id": PERSON_ID },
        primaryImageOfPage: { "@type": "ImageObject", url: `${SITE_URL}${PERSON.photo.path}` },
      },
      person,
    ] as const,
  };
}

/** Serializes JSON-LD for a `<script>` tag. Escaping `<` keeps data from ever closing the tag. */
export const serializeJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
