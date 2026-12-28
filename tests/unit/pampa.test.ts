import { describe, expect, it } from "vitest";
import { DEFS, SCENES, TWINKLES, grass, hill, hillY, rng, umbu } from "@/lib/pampa";

const markups = { defs: DEFS, twinkles: TWINKLES, ...Object.fromEntries(Object.entries(SCENES).map(([k, s]) => [k, s.markup])) };

describe("pampa drawings", () => {
  it("are deterministic, so prerendered pages don't change between builds", () => {
    const a = rng(42), b = rng(42);
    expect(Array.from({ length: 5 }, a)).toEqual(Array.from({ length: 5 }, b));
    const h = { base: 100, amp: 20, f: 0.003, ph: 1, fill: "#000" };
    expect(hill(h, 1600, 200)).toBe(hill(h, 1600, 200));
    expect(grass({ from: 0, to: 500, step: 30, y: hillY(h), fill: "#fff", seed: 3 })).toBe(
      grass({ from: 0, to: 500, step: 30, y: hillY(h), fill: "#fff", seed: 3 }),
    );
  });

  it("keep every hill within base ± amp", () => {
    const h = { base: 100, amp: 20, f: 0.003, ph: 1, fill: "#000" };
    for (let x = 0; x <= 3200; x += 37) {
      expect(hillY(h)(x)).toBeGreaterThanOrEqual(80);
      expect(hillY(h)(x)).toBeLessThanOrEqual(120);
    }
  });

  it.each(Object.entries(markups))("%s is valid decorative markup with no text or script", (_name, markup) => {
    expect(markup).not.toMatch(/NaN|undefined|Infinity/);
    expect(markup).not.toMatch(/<(text|title|desc|script|foreignObject|a)\b|\son\w+=/i);
    // Balanced tags: what doesn't self-close is closed
    const opened = markup.match(/<\w+(\s[^>]*)?(?<!\/)>/g)?.length ?? 0;
    const closed = markup.match(/<\/\w+>/g)?.length ?? 0;
    expect(opened).toBe(closed);
  });

  it("only reference shapes that DEFS defines", () => {
    const defined = new Set([...DEFS.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
    const used = new Set([...Object.values(markups).join("").matchAll(/href="#([^"]+)"/g)].map((m) => m[1]));
    expect(used.size).toBeGreaterThan(0);
    for (const id of used) expect(defined, id).toContain(id);
    // The star fields in Pampa.tsx fill with these two patterns
    expect(defined).toContain("pampa-stars-a");
    expect(defined).toContain("pampa-stars-b");
  });

  // Regression: with x/y on the <use>, the CSS sway rotated each tuft around the SVG's origin, so tufts far from the
  // left edge swung up and down by 100+ units and floated above the hill.
  it("place grass tufts with a translated group, never x/y on the <use>", () => {
    const g = grass({ from: 0, to: 300, step: 30, y: () => 50, fill: "#fff", seed: 1 });
    expect(g).toMatch(/<g transform="translate\(\d+ \d+\)"><use href="#pg\d"\/><\/g>/);
    expect(g).not.toMatch(/<use[^>]*\s[xy]="/);
  });

  it("draw the hero landscape wide enough for any screen and the umbu inside the drawing", () => {
    expect(SCENES.hero.viewBox).toBe("0 0 3200 270");
    const [, , , height] = SCENES.hero.viewBox.split(" ").map(Number);
    // umbu() places the tree's ground point; the shape reaches 123 units up at scale 1
    for (const m of SCENES.hero.markup.matchAll(/translate\((\d+) (\d+)\) scale\(([\d.]+)\)/g)) {
      const [x, y, s] = [Number(m[1]), Number(m[2]), Number(m[3])];
      expect(y - 123 * s, `umbu at x=${x}`).toBeGreaterThan(0);
      expect(y).toBeLessThan(height);
    }
    expect(umbu(10, 20, 0.5, "#000")).toBe('<use href="#pampa-umbu" class="pampa-umbu" transform="translate(10 20) scale(0.5)" fill="#000"/>');
  });
});
