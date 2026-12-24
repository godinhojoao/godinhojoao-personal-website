import en from "../../translations/en.json";
import pt from "../../translations/pt.json";
import {
  CAREER_START_YEAR,
  CERTIFICATIONS,
  EDUCATION,
  OTHER_EXPERTISE,
  PROFESSIONAL_START_YEAR,
  PERSON,
  SITE_URL,
  SKILLS,
  SOCIAL_PROFILES,
  fillYears,
  localeUrl,
} from "./site";

const bullet = (text: string) => `- ${text.replace(/^-\s*/, "")}`;

/**
 * /llms.txt (https://llmstxt.org): a plain-Markdown summary of the site for AI assistants and AI search
 * crawlers, which often don't run JavaScript. Built from the same translations as the page, so it never
 * drifts from what visitors see.
 */
export function buildLlmsTxt(now = new Date()) {
  const about = en.Main.About;
  const lines = [
    `# ${PERSON.name}: ${en.Metadata.jobTitle}`,
    "",
    `> ${fillYears(en.Metadata.description, now)}`,
    "",
    `${PERSON.name} (${PERSON.fullName}) is a Brazilian full stack software developer, coding since ${CAREER_START_YEAR} ` +
      `and working professionally since ${PROFESSIONAL_START_YEAR}, currently ${en.Main.Experiences.timelineData[0].title} ` +
      `at ${en.Main.Experiences.timelineData[0].companyName}.`,
    "",
    `- Website (English): ${localeUrl("en")}`,
    `- Website (Portuguese): ${localeUrl("pt")}`,
    `- Email: ${PERSON.email}`,
    `- Location: ${PERSON.address.locality}, Rio Grande do Sul, Brazil (works remotely)`,
    "- Languages: Portuguese (native), English",
    "",
    "## Services",
    "",
    about.servicesIntro,
    "",
    ...about.services.map((service) => `- **${service.title}**: ${service.description}`),
    "",
    "## Experience",
    "",
    ...en.Main.Experiences.timelineData.flatMap((job) => [
      `### ${job.title} at ${job.companyName} (${job.date})`,
      "",
      `${job.locationAndJobType}. Company website: ${job.titleHref}`,
      "",
      ...job.paragraphs.map(bullet),
      "",
    ]),
    "## Skills",
    "",
    ...[...SKILLS.map((skill) => skill.name), ...OTHER_EXPERTISE].map(bullet),
    "",
    "## Education and certifications",
    "",
    `- ${about.computerScience}, ${EDUCATION.computerScience.name} (${about.inProgress.toLowerCase()}): ${EDUCATION.computerScience.url}`,
    `- ${about.informaticsTechnician}, ${EDUCATION.informaticsTechnician.name} (${about.completed.toLowerCase()}): ${EDUCATION.informaticsTechnician.url}`,
    `- ${about.xiiAcademicJourney}: ${EDUCATION.academicJourneyCertificate}`,
    ...CERTIFICATIONS.map((certification) => `- ${certification.name} (${certification.issuer}): ${certification.url}`),
    "",
    `## About ${PERSON.givenName}, in ${PERSON.givenName}'s own words`,
    "",
    about.aboutMe,
    "",
    "## Contact and profiles",
    "",
    `- [Email](mailto:${PERSON.email}): ${PERSON.email}`,
    `- [LinkedIn](${SOCIAL_PROFILES.linkedin})`,
    `- [GitHub](${SOCIAL_PROFILES.github})`,
    `- [Blog on dev.to](${SOCIAL_PROFILES.devto}): technical articles`,
    "",
    "## Optional",
    "",
    `- [Portfolio in English](${localeUrl("en")}): ${en.Metadata.title}`,
    `- [Portfólio em português](${localeUrl("pt")}): ${pt.Metadata.title}`,
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    "",
  ];
  return lines.join("\n");
}
