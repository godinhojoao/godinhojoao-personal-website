import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TimelineItem } from "@/app/[locale]/components/TimelineItem/TimelineItem";
import type { ExperienceTimelineItem } from "@/app/[locale]/types/ExperienceTimelineItem";

const item: ExperienceTimelineItem = {
  id: "test",
  date: "Jan 2024 - Present",
  locationAndJobType: "Remote",
  title: "Software Engineer",
  titleHref: "https://example.com",
  companyName: "Example Inc",
  paragraphs: ["Intro paragraph.", "- First bullet", "-Second bullet"],
  order: "left-timeline",
};

describe("TimelineItem", () => {
  it("renders date, title, location and a company link opening in a new tab", () => {
    render(<TimelineItem {...item} />);
    expect(screen.getByText("Jan 2024 - Present")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Software Engineer" })).toBeInTheDocument();
    expect(screen.getByText("Remote")).toBeInTheDocument();

    const link = screen.getByRole("link", { name: "Example Inc" });
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it('turns paragraphs starting with "-" into bullets and strips the dash', () => {
    const { container } = render(<TimelineItem {...item} />);

    expect(Array.from(container.querySelectorAll(".role-text"), (p) => p.textContent)).toEqual(["Intro paragraph."]);
    expect(container.querySelectorAll("ul")).toHaveLength(1);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["First bullet", "Second bullet"]);
  });

  it("keeps the original order when text and bullets alternate", () => {
    const { container } = render(<TimelineItem {...item} paragraphs={["Intro", "- a", "-b", "Middle", "- c"]} />);
    const blocks = Array.from(container.querySelectorAll(".role-text, .role-bullets"), (el) =>
      el.tagName === "UL" ? Array.from(el.children, (li) => li.textContent) : el.textContent,
    );
    expect(blocks).toEqual(["Intro", ["a", "b"], "Middle", ["c"]]);
  });

  it.each([
    ["left-timeline", "role-left"],
    ["right-timeline", "role-right"],
  ])("%s puts the card on that side of the line, with left-aligned text", (order, sideClass) => {
    render(<TimelineItem {...item} order={order} />);
    const card = screen.getByRole("article");
    expect(card).toHaveClass("role", sideClass);
    // Both sides read left-to-right, so the company link and the bullets line up with the title
    expect(screen.getByRole("heading", { level: 3 }).parentElement).toHaveClass("text-left");
    expect(card.querySelector(".text-right")).toBeNull();
  });
});
