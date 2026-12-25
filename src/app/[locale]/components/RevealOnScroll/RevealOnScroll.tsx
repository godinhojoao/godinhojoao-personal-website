"use client";
import { useEffect } from "react";

const REVEALED = "is-revealed";

/**
 * Fades `.reveal` elements up the first time they scroll into view (styles in globals.css).
 *
 * Progressive enhancement: nothing is hidden until this runs (`html.reveal-ready`), so crawlers and visitors
 * without JavaScript always see everything. Elements already on screen are marked as revealed straight away and
 * never hidden, so nothing flashes and nothing rests half-transparent. Skipped for reduced motion.
 */
export function RevealOnScroll() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add(REVEALED);
          observer.unobserve(entry.target);
        }
      },
      // As soon as the top 40px of an element is on screen (tall cards don't wait for a percentage of their height)
      { rootMargin: "0px 0px -40px 0px" },
    );

    const watch = (element: Element) => {
      if (element.classList.contains(REVEALED)) return;
      const { top, bottom } = element.getBoundingClientRect();
      if (top < window.innerHeight && bottom > 0) element.classList.add(REVEALED);
      else observer.observe(element);
    };

    const root = document.documentElement;
    document.querySelectorAll(".reveal").forEach(watch);
    root.classList.add("reveal-ready");

    // Cards added later (blog "See more") are handled the same way, before they are painted
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(".reveal")) watch(node);
          node.querySelectorAll(".reveal").forEach(watch);
        });
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, []);

  return null;
}
