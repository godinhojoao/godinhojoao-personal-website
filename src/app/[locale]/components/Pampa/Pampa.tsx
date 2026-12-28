"use client";

import { useEffect, useRef } from "react";
import { DEFS, SCENES, TWINKLES } from "@/lib/pampa";
import "./Pampa.css";

/*
 * The pampa drawings (owner's pick, 2026-12-28): night sky, coxilhas, umbu, fence, grass. All decorative:
 * aria-hidden, no text, and inline SVG (never an <img>), so none of it can become the page's LCP element.
 * The markup comes from src/lib/pampa.ts (constants only, no user input), hence dangerouslySetInnerHTML.
 *
 * A client component on purpose, though it has no state: it is still rendered into the server HTML, but the RSC
 * payload then only references it. As a server component, every SVG string was also copied, escaped, into that
 * payload: +14.8 KB gzipped per page instead of ~+7 KB. The ~2 KB of drawing code is a cached, async JS chunk,
 * and the markup is deterministic, so hydration always matches.
 */

/**
 * Pauses a drawing's animations (swaying grass, twinkling stars) while it is off screen: ~240 SVG animations kept
 * the main thread 8% busy on a 4x-throttled phone even when only the hero was visible. These components never
 * re-render (no props change, no state), so toggling the class directly is safe.
 */
function usePausedOffscreen<T extends Element>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => el.classList.toggle("pampa-paused", !entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return ref;
}

type SvgProps = { className: string; scene: { viewBox: string; markup: string }; fit?: string };

const SceneSvg = ({ className, scene, fit = "xMidYMax slice" }: SvgProps) => (
  <svg
    className={className}
    viewBox={scene.viewBox}
    preserveAspectRatio={fit}
    aria-hidden="true"
    focusable="false"
    dangerouslySetInnerHTML={{ __html: scene.markup }}
  />
);

/** Shapes used many times (grass tufts, the umbu, star tiles). Rendered once per page, before the scenes. */
export const PampaDefs = () => (
  // Hidden with size 0, not display:none: patterns inside a display:none <svg> don't paint in Chrome
  <svg className="pampa-defs" width="0" height="0" aria-hidden="true" focusable="false">
    <defs dangerouslySetInnerHTML={{ __html: DEFS }} />
  </svg>
);

/** Repeating star field (fixed pixel size at any width) for the navy sections. */
export const StarField = ({ className = "" }: { className?: string }) => (
  <svg className={`pampa-stars ${className}`} aria-hidden="true" focusable="false">
    <rect width="100%" height="100%" fill="url(#pampa-stars-a)" />
    <rect width="100%" height="100%" fill="url(#pampa-stars-b)" />
  </svg>
);

/** Hero sky: the star field, a few twinkling stars and the Southern Cross. */
export const HeroSky = () => {
  const ref = usePausedOffscreen<HTMLDivElement>();
  return (
    <div className="hero-sky" aria-hidden="true" ref={ref}>
      <svg className="pampa-stars hero-stars" focusable="false">
        <rect width="100%" height="100%" fill="url(#pampa-stars-a)" />
        <rect width="100%" height="100%" fill="url(#pampa-stars-b)" />
        <g dangerouslySetInnerHTML={{ __html: TWINKLES }} />
      </svg>
      <SceneSvg className="southern-cross" scene={SCENES.southernCross} fit="xMidYMid meet" />
    </div>
  );
};

/** Bottom of the hero: the coxilhas, with the About section's paper as the front hill. */
export const HeroScene = () => {
  const ref = usePausedOffscreen<HTMLDivElement>();
  return (
    <div className="hero-scene" aria-hidden="true" ref={ref}>
      <SceneSvg className="pampa-scene" scene={SCENES.hero} />
    </div>
  );
};

/** Hills rising from a light section into the navy one below (sits on top of the navy section). */
export const HillEdge = ({ variant }: { variant: "experiences" | "blog" }) => (
  <SceneSvg
    className="pampa-edge"
    scene={variant === "experiences" ? SCENES.experiencesEdge : SCENES.blogEdge}
    fit="none"
  />
);

/** Pencil-sketch horizon under the contact links. */
export const ContactsVignette = () => {
  const ref = usePausedOffscreen<HTMLDivElement>();
  return (
    <div className="contacts-vignette" aria-hidden="true" ref={ref}>
      <SceneSvg className="pampa-scene" scene={SCENES.contacts} />
    </div>
  );
};

/** End of the blog: the night ends on the footer's light hill. */
export const BlogHorizon = () => {
  const ref = usePausedOffscreen<HTMLDivElement>();
  return (
    <div className="blog-horizon" aria-hidden="true" ref={ref}>
      <SceneSvg className="pampa-scene" scene={SCENES.blog} />
    </div>
  );
};
