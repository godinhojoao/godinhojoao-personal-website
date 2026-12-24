import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
    expect(photo).toHaveAttribute("sizes", "(min-width: 1024px) 33vw, 50vw");

    const educationList = screen.getByRole("heading", { name: messages.Main.About.education }).nextElementSibling as HTMLElement;
    const educationLinks = within(educationList).getAllByRole("link");
    expect(educationLinks).toHaveLength(5);
    for (const link of educationLinks) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(within(educationList).getByText(new RegExp(messages.Main.About.inProgress))).toBeInTheDocument();
    expect(within(educationList).getAllByRole("link", { name: messages.Main.About.viewCertificate })).toHaveLength(3);

    const skills = ["NestJS", "Node.js", "MongoDB", "PostgreSQL", "TypeScript", "GraphQL", "AWS", "React", "Angular", "Next.js", "Jest"];
    expect(skills.map((alt) => screen.getByAltText(alt).closest("a")?.getAttribute("target"))).toEqual(skills.map(() => "_blank"));
  });

  it("AboutSection lists the services with a call to action by email", () => {
    render(<AboutSection translations={messages.Main.About} />);
    const heading = screen.getByRole("heading", { level: 3, name: messages.Main.About.servicesTitle });
    expect(heading).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual(
      messages.Main.About.services.map((s) => s.title),
    );
    for (const service of messages.Main.About.services) expect(screen.getByText(service.description)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: messages.Main.About.servicesCta })).toHaveAttribute(
      "href",
      "mailto:godinhojoao2003@gmail.com",
    );
  });

  it("ExperiencesSection renders #experiences with every timeline item in order", () => {
    const { container } = render(<ExperiencesSection translations={messages.Main.Experiences} />);
    expect(container.querySelector("section#experiences")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: messages.Main.Experiences.title })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(
      messages.Main.Experiences.timelineData.map((i) => i.title),
    );
  });

  it("ContactSection renders #contacts with dark social icons", () => {
    const { container } = render(<ContactSection translations={messages.Main.Contacts} />);
    expect(container.querySelector("section#contacts")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: messages.Main.Contacts.infos })).toBeInTheDocument();
    expect(screen.getByText(messages.Main.Contacts.contactMe)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "godinhojoao2003@gmail.com" })).toHaveAttribute(
      "href",
      "mailto:godinhojoao2003@gmail.com",
    );
    expect(decodeURIComponent(screen.getByAltText("GitHub").getAttribute("src")!)).toContain("github-dark-icon.svg");
  });
});
