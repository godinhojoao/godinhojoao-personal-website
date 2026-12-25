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
    const paragraphs = Array.from(container.querySelectorAll("p.leading-snug"));

    expect(paragraphs.map((p) => p.textContent)).toEqual(["Intro paragraph.", "•First bullet", "•Second bullet"]);
    expect(paragraphs[0].querySelector("span")).toBeNull();
    // every paragraph except the last one gets bottom margin
    expect(paragraphs.map((p) => p.classList.contains("mb-2"))).toEqual([true, true, false]);
  });

  it.each([
    ["left-timeline", "items-start", "flex-row-left-timeline"],
    ["right-timeline", "items-end", "flex-row-right-timeline"],
  ])("%s uses %s / %s and left-aligned text", (order, itemsClass, rowClass) => {
    const { container } = render(<TimelineItem {...item} order={order} />);
    expect(container.firstElementChild).toHaveClass(itemsClass);
    expect(container.querySelector(`.${rowClass}`)).toBeInTheDocument();
    // Both sides read left-to-right, so the company link and the bullets line up with the title
    expect(screen.getByRole("heading", { level: 3 }).parentElement).toHaveClass("text-left");
    expect(container.querySelector(".text-right")).toBeNull();
  });
});
