import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EDUCATION } from "@/lib/site";
import { AboutSection } from "@/app/[locale]/components/PageSections/AboutSection/AboutSection";
import { ExperiencesSection } from "@/app/[locale]/components/PageSections/ExperiencesSection/ExperiencesSection";
import { ContactSection } from "@/app/[locale]/components/PageSections/ContactSection/ContactSection";
import en from "../../../translations/en.json";
import pt from "../../../translations/pt.json";

// The Header's scroll tracking and nav anchors rely on these section ids.
describe.each([
  ["en", en],
  ["pt", pt],
])("page sections (%s)", (_locale, messages) => {
  it("AboutSection renders #about with education links and the skills slider", () => {
    const { container } = render(<AboutSection translations={messages.Main.About} />);
    expect(container.querySelector("section#about")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: messages.Main.About.welcome })).toBeInTheDocument();
    expect(screen.getByText(messages.Main.About.aboutMe)).toBeInTheDocument();
    const photo = screen.getByAltText(messages.Main.About.photoAltText);
    expect(photo).toHaveAttribute("width", "800");
    expect(photo).toHaveAttribute("sizes", "(max-width: 768px) 220px, 340px");

    const listUnder = (heading: string) => screen.getByRole("heading", { name: heading }).nextElementSibling as HTMLElement;
    const educationList = listUnder(messages.Main.About.education);
    const certificationList = listUnder(messages.Main.About.certifications);
    expect(within(educationList).getAllByRole("link")).toHaveLength(6);
    expect(within(certificationList).getAllByRole("link")).toHaveLength(2);
    for (const link of [...within(educationList).getAllByRole("link"), ...within(certificationList).getAllByRole("link")]) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    // The degree comes first; the certifications are in their own list, JSNAD then AWS
    expect(within(educationList).getAllByRole("listitem")[0]).toHaveTextContent(messages.Main.About.inProgress);
    expect(within(educationList).getAllByRole("link", { name: messages.Main.About.viewCertificate })).toHaveLength(1);
    // The academic journey item also links the Alerta Animal app (both stores) and UFPel's article about it
    const hrefOf = (name: string) => within(educationList).getByRole("link", { name }).getAttribute("href");
    expect(hrefOf("Google Play: Alerta Animal")).toBe(EDUCATION.alertaAnimal.googlePlay);
    expect(hrefOf("App Store: Alerta Animal")).toBe(EDUCATION.alertaAnimal.appStore);
    expect(hrefOf(messages.Main.About.readUfpelArticle)).toBe(EDUCATION.alertaAnimal.article);
    expect(within(certificationList).getAllByRole("listitem").map((li) => li.firstChild?.textContent)).toEqual([
      "JSNAD: OpenJS Node.js Application Developer",
      "AWS Certified Cloud Practitioner",
    ]);

    const skills = ["NestJS", "Node.js", "MongoDB", "PostgreSQL", "TypeScript", "GraphQL", "AWS", "React", "Angular", "Next.js", "Jest"];
    expect(skills.map((alt) => screen.getByAltText(alt).closest("a")?.getAttribute("target"))).toEqual(skills.map(() => "_blank"));
  });

  it("ExperiencesSection renders #experiences with every timeline item in order", () => {
    const { container } = render(<ExperiencesSection translations={messages.Main.Experiences} />);
    expect(container.querySelector("section#experiences")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: messages.Main.Experiences.title })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(
      messages.Main.Experiences.timelineData.map((i) => i.title),
    );

    // Every role is fully expanded: all of its text is on the page and there is no "See more" toggle
    for (const { paragraphs } of messages.Main.Experiences.timelineData) {
      for (const paragraph of paragraphs) expect(screen.getByText(paragraph.replace(/^-\s*/, ""))).toBeInTheDocument();
    }
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("ContactSection renders #contacts with dark social icons", () => {
    const { container } = render(<ContactSection translations={messages.Main.Contacts} />);
    expect(container.querySelector("section#contacts")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: messages.Main.Contacts.infos })).toBeInTheDocument();
    expect(screen.getByText(messages.Main.Contacts.contactMe)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:godinhojoao2003@gmail.com");
    expect(decodeURIComponent(screen.getByAltText("GitHub").getAttribute("src")!)).toContain("github-dark-icon.svg");
  });

  it("ContactSection shows the logo (decorative) above its title", () => {
    const { container } = render(<ContactSection translations={messages.Main.Contacts} />);
    const logo = container.querySelector("img.contacts-logo")!;
    expect(logo).toHaveAttribute("alt", "");
    expect(logo.getAttribute("src")).toContain("app-icon");
    expect(logo.compareDocumentPosition(screen.getByRole("heading", { level: 2 }))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
