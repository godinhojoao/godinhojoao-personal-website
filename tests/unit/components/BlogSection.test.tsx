import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import BlogSection from "@/app/[locale]/components/PageSections/BlogSection/BlogSection";
import { Card } from "@/app/[locale]/components/Card/Card";
import type { BlogPost } from "@/app/[locale]/types/BlogPost";
import en from "../../../translations/en.json";
import pt from "../../../translations/pt.json";

const makePosts = (n: number): BlogPost[] =>
  Array.from({ length: n }, (_, i) => ({
    title: `Post ${i + 1}`,
    description: `Description ${i + 1}`,
    tags: `tag${i + 1}`,
    url: `https://dev.to/godinhojoao/post-${i + 1}`,
    cover_image: `https://media2.dev.to/cover-${i + 1}.png`,
  }));

const cardTitles = () => screen.queryAllByRole("heading", { level: 3 }).map((h) => h.textContent);

describe("BlogSection", () => {
  it("renders the #blog section with its heading", () => {
    const { container } = render(<BlogSection blogPosts={[]} translations={en.Main.Blog} />);
    expect(container.querySelector("section#blog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Blog" })).toBeInTheDocument();
  });

  it.each([0, 1, 2, 5, 30])("renders all %i posts at once, with no See more button", (n) => {
    render(<BlogSection blogPosts={makePosts(n)} translations={en.Main.Blog} />);
    expect(cardTitles()).toEqual(Array.from({ length: n }, (_, i) => `Post ${i + 1}`));
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("fades every card in on scroll", () => {
    const { container } = render(<BlogSection blogPosts={makePosts(3)} translations={en.Main.Blog} />);
    const cards = container.querySelectorAll(".posts > article");
    expect(cards).toHaveLength(3);
    cards.forEach((card) => expect(card).toHaveClass("reveal"));
  });

  it("uses the translated labels", () => {
    render(<BlogSection blogPosts={makePosts(3)} translations={pt.Main.Blog} />);
    expect(screen.getAllByRole("link", { name: /^Ler mais/ })).toHaveLength(3);
  });
});

describe("Card", () => {
  it("renders the post content and opens it in a new tab", () => {
    const [post] = makePosts(1);
    const { container } = render(<Card blogPost={post} translations={{ readMore: "Read more" }} />);
    const card = within(container);

    expect(card.getByRole("heading", { name: "Post 1" })).toBeInTheDocument();
    expect(card.getByText("Description 1")).toBeInTheDocument();
    expect(card.getByText("tag1")).toBeInTheDocument();
    expect(card.getByRole("img")).toHaveAttribute("alt", "Post 1");

    // Visible text stays "Read more"; the accessible name includes the title (descriptive link text for SEO/a11y).
    const link = card.getByRole("link", { name: "Read more: Post 1" });
    expect(link.querySelector(".sr-only")).toHaveTextContent(": Post 1");
    expect(link).toHaveAttribute("href", post.url);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
