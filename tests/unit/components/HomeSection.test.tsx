import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HomeSection } from "@/app/[locale]/components/PageSections/HomeSection/HomeSection";
import { LanguageSwitcher } from "@/app/[locale]/components/LanguageSwitcher/LanguageSwitcher";
import { SocialContacts } from "@/app/[locale]/components/SocialContacts/SocialContacts";
import { Footer } from "@/app/[locale]/components/Footer/Footer";
import en from "../../../translations/en.json";
import pt from "../../../translations/pt.json";

describe("HomeSection", () => {
  it("computes years of experience from the current year (since 2019 / 2021)", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-06-15T12:00:00Z"));
    render(<HomeSection translations={en.Main.Home} />);

    const expected = en.Main.Home.yearsDeveloping
      .replace("{YEARS_DEVELOPING}", "7")
      .replace("{YEARS_DEVELOPING_PROFESSIONALLY}", "5");
    expect(screen.getByText(expected)).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("{YEARS_");
  });

  it("renders the #home section with the greeting", () => {
    const { container } = render(<HomeSection translations={en.Main.Home} />);
    expect(container.querySelector("section#home")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Hello! I'm João Godinho, Software Developer.");
  });

  it.each([
    ["en", en],
    ["pt", pt],
  ])("%s has a call to action that scrolls to the contacts", (_locale, messages) => {
    render(<HomeSection translations={messages.Main.Home} />);
    expect(screen.getByRole("link", { name: messages.Main.Home.cta })).toHaveAttribute("href", "#contacts");
  });

  it.each([
    ["en", en, "en.png", "Flag of the United States"],
    ["pt", pt, "pt.png", "Bandeira do Brasil"],
  ])("shows the %s flag for %s translations", (_locale, messages, flagFile, alt) => {
    render(<HomeSection translations={messages.Main.Home} />);
    const flag = screen.getByAltText(alt);
    expect(decodeURIComponent(flag.getAttribute("src")!)).toContain(`/images/${flagFile}`);
  });
});

describe("LanguageSwitcher", () => {
  it("links to both locales; the flag toggles to the other one", () => {
    const { rerender } = render(<LanguageSwitcher locale="en" flagImageAltText="flag" />);
    expect(screen.getByRole("link", { name: "pt-BR" })).toHaveAttribute("href", "/pt");
    expect(screen.getByRole("link", { name: "en-US" })).toHaveAttribute("href", "/en");
    expect(screen.getByRole("link", { name: "flag" })).toHaveAttribute("href", "/pt");
    expect(screen.getByRole("link", { name: "pt-BR" })).toHaveAttribute("hreflang", "pt-BR");
    expect(screen.getByRole("link", { name: "en-US" })).toHaveAttribute("hreflang", "en-US");
    expect(screen.getByRole("link", { name: "flag" })).toHaveAttribute("hreflang", "pt-BR");

    rerender(<LanguageSwitcher locale="pt" flagImageAltText="flag" />);
    expect(screen.getByRole("link", { name: "flag" })).toHaveAttribute("href", "/en");
  });

  it("highlights the active locale label with a gradient", () => {
    const { rerender } = render(<LanguageSwitcher locale="en" flagImageAltText="flag" />);
    expect(screen.getByRole("link", { name: "en-US" })).toHaveClass("bg-clip-text");
    expect(screen.getByRole("link", { name: "pt-BR" })).not.toHaveClass("bg-clip-text");

    rerender(<LanguageSwitcher locale="pt" flagImageAltText="flag" />);
    expect(screen.getByRole("link", { name: "pt-BR" })).toHaveClass("bg-clip-text");
    expect(screen.getByRole("link", { name: "en-US" })).not.toHaveClass("bg-clip-text");
  });
});

describe("SocialContacts", () => {
  const expectedLinks = [
    ["GitHub", "https://github.com/godinhojoao", "github"],
    ["LinkedIn", "https://www.linkedin.com/in/joaogodinhoo/", "linkedin"],
    ["DevTo", "https://dev.to/godinhojoao", "devto"],
    ["Email", "mailto:godinhojoao2003@gmail.com", "email"],
  ] as const;

  it.each([
    [undefined, "light"],
    [true, "dark"],
  ])("useDarkIcons=%s renders %s icons for every contact", (useDarkIcons, variant) => {
    render(<SocialContacts useDarkIcons={useDarkIcons} />);
    for (const [alt, href, icon] of expectedLinks) {
      const img = screen.getByAltText(alt);
      expect(img.closest("a")).toHaveAttribute("href", href);
      expect(img.closest("a")).toHaveAttribute("target", "_blank");
      // rel="me" marks the profiles as João's own (identity links); the email link doesn't get it.
      expect(img.closest("a")).toHaveAttribute("rel", icon === "email" ? "noopener noreferrer" : "me noopener noreferrer");
      expect(decodeURIComponent(img.getAttribute("src")!)).toContain(`/icons/${icon}-${variant}-icon.svg`);
    }
  });
});

describe("Footer", () => {
  it("shows the current year and the translated texts", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2031-01-01T12:00:00Z"));
    render(<Footer translations={pt.Footer} />);
    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "© 2031 Todos os direitos reservados | Desenvolvido por João Godinho",
    );
  });
});
