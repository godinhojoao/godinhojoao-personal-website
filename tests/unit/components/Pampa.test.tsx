import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HomeSection } from "@/app/[locale]/components/PageSections/HomeSection/HomeSection";
import { ExperiencesSection } from "@/app/[locale]/components/PageSections/ExperiencesSection/ExperiencesSection";
import { ContactSection } from "@/app/[locale]/components/PageSections/ContactSection/ContactSection";
import BlogSection from "@/app/[locale]/components/PageSections/BlogSection/BlogSection";
import { PampaDefs } from "@/app/[locale]/components/Pampa/Pampa";
import en from "../../../translations/en.json";

// The pampa drawings are decoration: hidden from assistive tech, no text, and they must not change any copy.
describe("pampa drawings in the page sections", () => {
  const sections = [
    ["HomeSection", () => <HomeSection translations={en.Main.Home} />, [".hero-sky", ".hero-scene"]],
    ["ExperiencesSection", () => <ExperiencesSection translations={en.Main.Experiences} />, [".pampa-edge", ".pampa-stars"]],
    ["ContactSection", () => <ContactSection translations={en.Main.Contacts} />, [".contacts-vignette"]],
    ["BlogSection", () => <BlogSection blogPosts={[]} translations={en.Main.Blog} />, [".pampa-edge", ".pampa-stars", ".blog-horizon"]],
  ] as const;

  it.each(sections)("%s renders its drawings aria-hidden and without text", (_name, ui, selectors) => {
    const { container } = render(ui());
    for (const selector of selectors) {
      const el = container.querySelector(selector);
      expect(el, selector).toBeInTheDocument();
      expect(el!.closest('[aria-hidden="true"]'), selector).not.toBeNull();
      expect(el!.textContent).toBe("");
    }
    // Every <svg> in the section is decorative
    for (const svg of container.querySelectorAll("svg")) {
      expect(svg.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it("HomeSection keeps its copy exactly as in the translations", () => {
    const { container } = render(<HomeSection translations={en.Main.Home} />);
    const expected = `${en.Main.Home.hello} João Godinho, ${en.Main.Home.softwareDeveloper}.`.replace(/\s+/g, " ");
    expect(container.querySelector("h1")!.textContent!.replace(/\s+/g, " ")).toBe(expected);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
  });

  it("PampaDefs is invisible (size 0, not display:none, which breaks patterns in Chrome)", () => {
    const { container } = render(<PampaDefs />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("width", "0");
    expect(svg).toHaveAttribute("height", "0");
    expect(svg.querySelector("#pampa-umbu")).not.toBeNull();
  });
});
