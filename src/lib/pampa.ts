/**
 * The pampa of Rio Grande do Sul, drawn as SVG: rolling hills (coxilhas), the lone umbu tree, wire fences, grass
 * in the wind and the night sky with the Southern Cross. Owner's pick (2026-12-28, prototype "V1 · Your site under
 * the pampa night sky"); `components/Pampa` inlines this markup in the page.
 *
 * Pure functions over constants only (never user input), so the markup is safe to inline. Seeded randomness keeps
 * it identical on every build, so prerendered pages don't change between deploys.
 *
 * Responsive by construction: the landscapes are drawn 3200 units wide and shown with `xMidYMax slice`, so a phone
 * sees the middle and a 3440px monitor sees nearly all of it, always at full height (the umbu is never cut).
 * Stars are a pattern in CSS pixels, so they keep their size at any width. Shapes used many times (grass tufts,
 * the umbu, the star tiles) are defined once in DEFS and reused with <use>/url(#id) to keep the HTML small.
 */

export type Hill = { base: number; amp: number; f: number; ph: number; fill: string };
type Point = [number, number];
type Scene = { viewBox: string; markup: string };

/** Integer coordinates: sub-unit precision is invisible at these sizes and would only add bytes. */
const n = (value: number) => Math.round(value);
/** One decimal, for the small shapes (tuft blades, stars) that are drawn at a few px. */
const d1 = (value: number) => Math.round(value * 10) / 10;

/** Small seeded PRNG (mulberry32): the same seed always gives the same drawing. */
export function rng(seed: number) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The hill's height at x: two sine waves, gentle like the coxilhas. */
export const hillY = (hill: Hill) => (x: number) =>
  hill.base - hill.amp * (0.62 * Math.sin(x * hill.f + hill.ph) + 0.38 * Math.sin(x * hill.f * 2.3 + hill.ph * 1.7));

/** A smooth curve through the points (Catmull-Rom converted to cubic Béziers). */
export function smooth(points: Point[]) {
  return points.reduce((path, p2, i) => {
    if (i === 0) return `M${n(p2[0])} ${n(p2[1])}`;
    const p0 = points[i - 2] ?? points[i - 1];
    const p1 = points[i - 1];
    const p3 = points[i + 1] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    return `${path}C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`;
  }, "");
}

/** A filled hill from x = 0 to `width`, closed down to `bottom` (a little wider, so the edges never show). */
export function hill(h: Hill, width: number, bottom: number, step = 160) {
  const y = hillY(h);
  const points: Point[] = [];
  for (let x = -step; x <= width + step; x += step) points.push([x, y(x)]);
  return `<path d="${smooth(points)}L${width + step} ${bottom}L${-step} ${bottom}Z" fill="${h.fill}"/>`;
}

/** The umbu (defined once in DEFS), standing on the ground at (x, y). */
export const umbu = (x: number, y: number, scale: number, fill: string) =>
  `<use href="#pampa-umbu" class="pampa-umbu" transform="translate(${n(x)} ${n(y)}) scale(${scale})" fill="${fill}"/>`;

type FenceOptions = { from: number; to: number; count: number; h0: number; h1: number; y: (x: number) => number; post: string; wire: string };

/** A wire fence (aramado) along a hill: posts from `h0` to `h1` tall (smaller = farther away) and three wires. */
export function fence({ from, to, count, h0, h1, y, post, wire }: FenceOptions) {
  let posts = "";
  const tops: Point[] = [];
  const heights: number[] = [];
  for (let i = 0; i < count; i++) {
    const k = i / (count - 1);
    const x = from + (to - from) * k;
    const h = h0 + (h1 - h0) * k;
    const ground = y(x) + 2;
    const w = Math.max(2, n(h / 9));
    posts += `M${n(x - w / 2)} ${n(ground)}v${-n(h)}h${w}v${n(h)}Z`;
    tops.push([x, ground]);
    heights.push(h);
  }
  const wires = [0.3, 0.6, 0.88]
    .map((f) => `M${tops.map(([x, ground], i) => `${n(x)} ${n(ground - heights[i] * f)}`).join("L")}`)
    .join("");
  const width = d1(Math.max(1, h0 / 40));
  return `<path d="${posts}" fill="${post}"/><path d="${wires}" fill="none" stroke="${wire}" stroke-width="${width}"/>`;
}

type GrassOptions = { from: number; to: number; step: number; y: (x: number) => number; fill: string; seed: number; scale?: number };

/**
 * Grass tufts along a hill line: <use> of the four tuft shapes in DEFS (~50 bytes per tuft instead of ~200).
 * Each <use> sits in a translated <g> instead of using x/y: with x/y, the CSS sway rotates it around the SVG's
 * origin, not its own base, and tufts far from the left edge swing up and down by 100+ units.
 * `scale` shrinks the tufts (the coordinates are divided by it so they still sit on the line).
 */
export function grass({ from, to, step, y, fill, seed, scale = 1 }: GrassOptions) {
  const rand = rng(seed);
  let uses = "";
  for (let x = from; x <= to; x += step * (0.7 + rand() * 0.6)) {
    const variant = Math.floor(rand() * TUFT_COUNT);
    uses += `<g transform="translate(${n(x / scale)} ${n((y(x) + 3) / scale)})"><use href="#pg${variant}"/></g>`;
  }
  const transform = scale === 1 ? "" : ` transform="scale(${scale})"`;
  return `<g class="pampa-grass" fill="${fill}"${transform}>${uses}</g>`;
}

// ---------- shared definitions (rendered once per page by <PampaDefs>) ----------

const TUFT_COUNT = 4;

/** A tuft of grass: 4–7 thin curved blades, base centered on (0, 0). */
function tuft(seed: number, height: number) {
  const rand = rng(seed);
  const blades = 4 + Math.floor(rand() * 4);
  let path = "";
  for (let b = 0; b < blades; b++) {
    const x = (b - blades / 2) * 2.2;
    const lean = (rand() - 0.5) * height * 0.9;
    const h = height * (0.55 + rand() * 0.45);
    path +=
      `M${d1(x - 1.3)} 0Q${d1(x + lean * 0.35)} ${d1(-h * 0.6)} ${d1(x + lean)} ${d1(-h)}` +
      `Q${d1(x + lean * 0.35 + 1)} ${d1(-h * 0.55)} ${d1(x + 1.3)} 0Z`;
  }
  return path;
}

/** The umbu: thick gnarled trunk with a wide base, low and very wide canopy. Ground at y = 0, ~190 wide, ~123 tall. */
const UMBU_CANOPY: [number, number, number][] = [
  [-62, -62, 20], [-40, -78, 27], [-12, -90, 31], [20, -88, 30], [48, -76, 26], [70, -60, 18],
  [-24, -66, 24], [30, -64, 24], [0, -70, 26], [-82, -54, 11], [86, -52, 10],
];
const UMBU_TRUNK =
  "M-30 2C-22-4-13-12-11-26C-10-38-16-46-30-54L-24-58C-12-52-5-46-1-40C3-48 12-55 26-60L30-55C17-48 10-40 10-28C11-14 22-5 34 2Z";

/** Stars in a square tile, drawn as round-capped zero-length strokes (a dot is ~9 bytes). */
function starTile(id: string, size: number, count: number, seed: number) {
  const rand = rng(seed);
  const groups = [
    { width: 1.3, opacity: 0.45, dots: "" },
    { width: 1.8, opacity: 0.65, dots: "" },
    { width: 2.6, opacity: 0.85, dots: "" },
  ];
  for (let i = 0; i < count; i++) {
    const group = groups[rand() < 0.55 ? 0 : rand() < 0.75 ? 1 : 2];
    group.dots += `M${n(4 + rand() * (size - 8))} ${n(4 + rand() * (size - 8))}h0`;
  }
  return (
    `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">` +
    groups
      .map((g) => `<path d="${g.dots}" stroke="#fff" stroke-width="${g.width}" stroke-linecap="round" opacity="${g.opacity}"/>`)
      .join("") +
    `</pattern>`
  );
}

export const DEFS =
  `<g id="pampa-umbu"><path d="${UMBU_TRUNK}"/>${UMBU_CANOPY.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join("")}</g>` +
  // Short ids (pg = pampa grass): each one is repeated in ~190 <use> elements
  [14, 18, 22, 16].map((height, i) => `<path id="pg${i}" d="${tuft(40 + i * 7, height)}"/>`).join("") +
  starTile("pampa-stars-a", 420, 16, 4) +
  starTile("pampa-stars-b", 610, 18, 9);

// ---------- scenes ----------

const PAPER = "#f3f6ff"; // --paper: the light sections
const WIDE = 3200;

/** Hero: three coxilhas; the umbu and the fence stand on the middle one; the front one is the About section's paper. */
function heroScene(): Scene {
  const far: Hill = { base: 104, amp: 24, f: 0.0042, ph: 1, fill: "#13306f" };
  const mid: Hill = { base: 176, amp: 26, f: 0.0031, ph: 2.4, fill: "#0c2156" };
  const front: Hill = { base: 234, amp: 15, f: 0.0025, ph: 0.6, fill: PAPER };
  const midY = hillY(mid);
  const markup =
    hill(far, WIDE, 270) +
    umbu(760, hillY(far)(760) + 4, 0.42, "#0e2860") + // a far-away umbu, seen on wide screens
    hill(mid, WIDE, 270) +
    fence({ from: 560, to: 1650, count: 23, h0: 46, h1: 18, y: midY, post: "#06133a", wire: "#3a5aa6" }) +
    // x = 1760: inside the 576 units a 320px phone sees (1312–1888), at ~2/3 of the width on desktop
    umbu(1760, midY(1760) + 6, 1.05, "#06133a") +
    hill(front, WIDE, 270) +
    grass({ from: 0, to: WIDE, step: 34, y: hillY(front), fill: PAPER, seed: 11 });
  return { viewBox: `0 0 ${WIDE} 270`, markup };
}

/** Light → navy, above the Experiences and Blog sections: two hills, no objects (safe to stretch). */
function edge(phase: number): Scene {
  const back: Hill = { base: 58, amp: 24, f: 0.0036, ph: 1.8 + phase, fill: "#11295f" };
  const front: Hill = { base: 88, amp: 20, f: 0.0028, ph: 0.3 + phase, fill: "#091a41" };
  return { viewBox: "0 0 1600 120", markup: hill(back, 1600, 121) + hill(front, 1600, 121) };
}

/** Under the contact links: the horizon, a fence and an umbu in thin blue-gray, like a pencil sketch. */
function contactsVignette(): Scene {
  const ground = hillY({ base: 92, amp: 5, f: 0.006, ph: 0.8, fill: "" });
  const line = smooth(Array.from({ length: 21 }, (_, i): Point => [i * 38, ground(i * 38)]));
  const markup =
    `<path d="${line}" fill="none" stroke="#c3cfee" stroke-width="2"/>` +
    fence({ from: 90, to: 400, count: 10, h0: 22, h1: 12, y: ground, post: "#c3cfee", wire: "#c3cfee" }) +
    umbu(530, ground(530) + 2, 0.6, "#b7c5ea") +
    grass({ from: 10, to: 750, step: 40, y: ground, fill: "#c3cfee", seed: 3, scale: 0.6 });
  return { viewBox: "0 0 760 110", markup };
}

/** End of the Blog: the night ends on a light hill (the footer's paper) with grass, an umbu on the hill behind. */
function blogHorizon(): Scene {
  const back: Hill = { base: 88, amp: 18, f: 0.0034, ph: 2.9, fill: "#15306b" };
  const front: Hill = { base: 136, amp: 10, f: 0.0027, ph: 1.2, fill: PAPER };
  const markup =
    hill(back, WIDE, 161) +
    umbu(1750, hillY(back)(1750) + 4, 0.6, "#050f2e") +
    hill(front, WIDE, 161) +
    grass({ from: 0, to: WIDE, step: 36, y: hillY(front), fill: PAPER, seed: 21 });
  return { viewBox: `0 0 ${WIDE} 160`, markup };
}

/** Cruzeiro do Sul (Southern Cross): Gacrux, Acrux, Mimosa, Imai and the small Ginan, with soft halos. */
function southernCross(): Scene {
  const stars: [number, number, number][] = [[0, 0, 2.4], [6, 64, 2.8], [-27, 31, 2.6], [25, 22, 2], [14, 46, 1.3]];
  const markup = stars
    .map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r * 2.6}" opacity=".16"/><circle cx="${cx}" cy="${cy}" r="${r}"/>`)
    .join("");
  return { viewBox: "-36 -8 72 82", markup: `<g fill="#fff">${markup}</g>` };
}

/** A few stars that twinkle, placed in % so they spread over any hero size. */
function twinkles() {
  const rand = rng(17);
  let markup = "";
  for (let i = 0; i < 18; i++) {
    markup += `<circle cx="${d1(2 + rand() * 96)}%" cy="${d1(3 + Math.pow(rand(), 1.3) * 62)}%" r="${d1(0.9 + rand() * 0.9)}" class="pampa-twinkle pampa-t${i % 3}"/>`;
  }
  return `<g fill="#fff">${markup}</g>`;
}

export const SCENES = {
  hero: heroScene(),
  experiencesEdge: edge(0),
  blogEdge: edge(1.3),
  contacts: contactsVignette(),
  blog: blogHorizon(),
  southernCross: southernCross(),
};
export const TWINKLES = twinkles();
