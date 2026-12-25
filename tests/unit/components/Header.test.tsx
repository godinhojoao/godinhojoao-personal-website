import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { Header } from "@/app/[locale]/components/Header/Header";
import en from "../../../translations/en.json";

const ACTIVE_CLASS = "bg-[#1244b1]";
const SECTION_OFFSETS: Record<string, number> = { about: 1000, experiences: 2000, contacts: 3000, blog: 4000 };

/** The section links in the menu pill (the corner logo is a link too, outside the nav). */
function navLinks() {
  return within(screen.getByRole("navigation")).getAllByRole("link");
}

function activeLinkLabel() {
  return navLinks().find((a) => a.className.includes(ACTIVE_CLASS))?.textContent;
}

function scrollTo(y: number) {
  act(() => {
    Object.defineProperty(window, "scrollY", { value: y, configurable: true });
    fireEvent.scroll(window);
  });
}

describe("Header", () => {
  it("renders one anchor link per section, pointing to the current locale", () => {
    render(<Header translations={en.Header} locale="en" />);
    const links = navLinks();
    expect(links.map((a) => a.textContent)).toEqual(["Home", "About", "Experiences", "Contacts", "Blog"]);
    expect(links.map((a) => a.getAttribute("href"))).toEqual(
      ["home", "about", "experiences", "contacts", "blog"].map((id) => expect.stringMatching(new RegExp(`^/en/?#${id}$`))),
    );
  });

  it("uses the locale in the hrefs", () => {
    render(<Header translations={en.Header} locale="pt" />);
    expect(screen.getByRole("link", { name: "About" }).getAttribute("href")).toMatch(/^\/pt\/?#about$/);
  });

  it("highlights Home initially and the clicked link afterwards", async () => {
    // jsdom cannot perform real navigations; stop the browser default so it doesn't log noise.
    const preventNavigation = (e: Event) => e.preventDefault();
    window.addEventListener("click", preventNavigation, { capture: true });
    onTestFinished(() => window.removeEventListener("click", preventNavigation, { capture: true }));
    render(<Header translations={en.Header} locale="en" />);
    expect(activeLinkLabel()).toBe("Home");

    await userEvent.click(screen.getByRole("link", { name: "Experiences" }));
    expect(activeLinkLabel()).toBe("Experiences");
    expect(navLinks().filter((a) => a.className.includes(ACTIVE_CLASS))).toHaveLength(1);
  });

  it("has the logo in the corner, linking back to the top and highlighting Home", async () => {
    const preventNavigation = (e: Event) => e.preventDefault();
    window.addEventListener("click", preventNavigation, { capture: true });
    onTestFinished(() => window.removeEventListener("click", preventNavigation, { capture: true }));
    render(<Header translations={en.Header} locale="pt" />);
    const logo = screen.getByRole("link", { name: "João Godinho" });
    expect(logo).toHaveClass("corner-logo");
    expect(logo.getAttribute("href")).toMatch(/^\/pt\/?#home$/);
    expect(logo.querySelector("img")).toHaveAttribute("src", expect.stringContaining("app-icon"));

    await userEvent.click(screen.getByRole("link", { name: "Blog" }));
    await userEvent.click(logo);
    expect(activeLinkLabel()).toBe("Home");
  });

  describe("scroll tracking", () => {
    const originalOffsetTop = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetTop")!;

    beforeEach(() => {
      Object.defineProperty(HTMLElement.prototype, "offsetTop", {
        configurable: true,
        get(this: HTMLElement) {
          return SECTION_OFFSETS[this.id] ?? 0;
        },
      });
      for (const id of ["home", ...Object.keys(SECTION_OFFSETS)]) {
        const section = document.createElement("section");
        section.id = id;
        document.body.appendChild(section);
      }
    });

    afterEach(() => {
      Object.defineProperty(HTMLElement.prototype, "offsetTop", originalOffsetTop);
      document.querySelectorAll("section").forEach((s) => s.remove());
    });

    it.each([
      [0, "Home"],
      [939, "Home"], // 60px before "about" still counts as the previous section
      [940, "About"],
      [1939, "About"],
      [1940, "Experiences"],
      [2940, "Contacts"],
      [3940, "Blog"],
      [9999, "Blog"],
    ])("scrollY=%i highlights %s", (y, label) => {
      render(<Header translations={en.Header} locale="en" />);
      scrollTo(y);
      expect(activeLinkLabel()).toBe(label);
    });

    it("stops listening to scroll after unmount", () => {
      const removeSpy = vi.spyOn(window, "removeEventListener");
      const { unmount } = render(<Header translations={en.Header} locale="en" />);
      unmount();
      expect(removeSpy).toHaveBeenCalledWith("scroll", expect.any(Function));
    });
  });
});
