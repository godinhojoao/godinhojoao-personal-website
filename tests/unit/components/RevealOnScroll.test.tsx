import { act, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RevealOnScroll } from "@/app/[locale]/components/RevealOnScroll/RevealOnScroll";

/** Minimal IntersectionObserver: records what is observed and lets the test report an element as visible. */
class FakeIntersectionObserver {
  static last: FakeIntersectionObserver;
  observed = new Set<Element>();
  constructor(private callback: IntersectionObserverCallback) {
    FakeIntersectionObserver.last = this;
  }
  observe(element: Element) {
    this.observed.add(element);
  }
  unobserve(element: Element) {
    this.observed.delete(element);
  }
  disconnect() {
    this.observed.clear();
  }
  show(target: Element) {
    act(() => this.callback([{ isIntersecting: true, target } as IntersectionObserverEntry], this as never));
  }
}

const stubReducedMotion = (reduce: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: reduce && query.includes("reduce") }) as MediaQueryList);

/** Adds a `.reveal` element; `onScreen` fakes its position inside the viewport. */
function addRevealElement(onScreen: boolean) {
  const element = document.createElement("div");
  element.className = "reveal";
  const top = onScreen ? 100 : window.innerHeight + 500;
  element.getBoundingClientRect = () => ({ top, bottom: top + 200 }) as DOMRect;
  document.body.appendChild(element);
  return element;
}

const html = document.documentElement;

describe("RevealOnScroll", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    html.className = "";
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    stubReducedMotion(false);
  });

  it("never hides what is already on screen and reveals the rest when it scrolls into view", () => {
    const onScreen = addRevealElement(true);
    const below = addRevealElement(false);
    const { unmount } = render(<RevealOnScroll />);

    expect(html).toHaveClass("reveal-ready");
    expect(onScreen).toHaveClass("is-revealed");
    expect(below).not.toHaveClass("is-revealed");
    expect([...FakeIntersectionObserver.last.observed]).toEqual([below]);

    FakeIntersectionObserver.last.show(below);
    expect(below).toHaveClass("is-revealed");
    expect(FakeIntersectionObserver.last.observed.size).toBe(0);

    unmount();
    expect(html).not.toHaveClass("reveal-ready");
  });

  it("also watches elements added later (e.g. after a client-side navigation)", async () => {
    render(<RevealOnScroll />);
    const added = addRevealElement(false);
    await act(() => Promise.resolve()); // MutationObserver callbacks run as microtasks
    expect(FakeIntersectionObserver.last.observed.has(added)).toBe(true);
  });

  it("does nothing (hides nothing) with reduced motion or without IntersectionObserver", () => {
    addRevealElement(false);
    stubReducedMotion(true);
    const { unmount } = render(<RevealOnScroll />);
    expect(html).not.toHaveClass("reveal-ready");
    unmount();

    stubReducedMotion(false);
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<RevealOnScroll />);
    expect(html).not.toHaveClass("reveal-ready");
  });
});
