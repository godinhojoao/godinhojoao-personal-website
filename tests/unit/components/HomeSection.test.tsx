import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HomeSection } from "@/app/[locale]/components/PageSections/HomeSection/HomeSection";
import { LanguageSwitcher } from "@/app/[locale]/components/LanguageSwitcher/LanguageSwitcher";
import { SocialContacts } from "@/app/[locale]/components/SocialContacts/SocialContacts";
import { Footer } from "@/app/[locale]/components/Footer/Footer";
import en from "../../../translations/en.json";
import pt from "../../../translations/pt.json";

describe("HomeSection", () => {
  it("computes full years of experience, rounded down (since Feb 25 2019 / Jun 1 2021)", () => {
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
    ["en", en, "en-US"],
    ["pt", pt, "pt-BR"],
  ])("marks %s as the current language", (_locale, messages, label) => {
    render(<HomeSection translations={messages.Main.Home} />);
    expect(screen.getByRole("link", { name: label })).toHaveAttribute("aria-current", "page");
    expect(screen.getAllByRole("link").filter((a) => a.hasAttribute("aria-current"))).toHaveLength(1);
  });
});

describe("LanguageSwitcher", () => {
  it("links to both locales with hreflang and a decorative flag", () => {
    render(<LanguageSwitcher locale="en" />);
    for (const [label, href, flag] of [
      ["en-US", "/en", "en.png"],
      ["pt-BR", "/pt", "pt.png"],
    ]) {
      const link = screen.getByRole("link", { name: label });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("hreflang", label);
      // The label names the language, so the flag image is decorative
      const img = link.querySelector("img")!;
      expect(img).toHaveAttribute("alt", "");
      expect(decodeURIComponent(img.getAttribute("src")!)).toContain(`/images/${flag}`);
    }
  });

  it("highlights only the current locale", () => {
    const { rerender } = render(<LanguageSwitcher locale="en" />);
    expect(screen.getByRole("link", { name: "en-US" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "en-US" })).toHaveClass("is-current");
    expect(screen.getByRole("link", { name: "pt-BR" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "pt-BR" })).not.toHaveClass("is-current");

    rerender(<LanguageSwitcher locale="pt" />);
    expect(screen.getByRole("link", { name: "pt-BR" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "en-US" })).not.toHaveAttribute("aria-current");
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

  it("shows the logo (decorative) next to the text", () => {
    render(<Footer translations={pt.Footer} />);
    const logo = screen.getByRole("contentinfo").querySelector("img.footer-logo")!;
    expect(logo).toHaveAttribute("alt", "");
    expect(logo.getAttribute("src")).toContain("app-icon");
  });
});
