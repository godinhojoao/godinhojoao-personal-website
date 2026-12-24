import { describe, expect, it } from "vitest";
import en from "../../translations/en.json";
import pt from "../../translations/pt.json";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** Returns every key path in the object (array items are indexed), e.g. "Main.Home.hello". */
function keyPaths(value: Json, prefix = ""): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, i) => keyPaths(item, `${prefix}[${i}]`));
  }
  if (value !== null && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      return [path, ...keyPaths(child, path)];
    });
  }
  return [];
}

function leafStrings(value: Json, prefix = ""): [string, string][] {
  if (typeof value === "string") return [[prefix, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => leafStrings(v, `${prefix}[${i}]`));
  if (value !== null && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => leafStrings(v, prefix ? `${prefix}.${k}` : k));
  }
  return [];
}

describe("translations", () => {
  it("en and pt have exactly the same keys (including array lengths)", () => {
    expect(keyPaths(pt as Json).sort()).toEqual(keyPaths(en as Json).sort());
  });

  it.each([
    ["en", en],
    ["pt", pt],
  ])("%s has no empty strings", (_locale, messages) => {
    const empty = leafStrings(messages as Json).filter(([, v]) => v.trim() === "");
    expect(empty).toEqual([]);
  });

  it.each([
    ["en", en],
    ["pt", pt],
  ])("%s yearsDeveloping keeps both placeholders replaced by HomeSection", (_locale, messages) => {
    expect(messages.Main.Home.yearsDeveloping).toContain("{YEARS_DEVELOPING}");
    expect(messages.Main.Home.yearsDeveloping).toContain("{YEARS_DEVELOPING_PROFESSIONALLY}");
  });

  // HomeSection decides which locale is active by checking this word (see HomeSection.tsx).
  it('only the pt softwareDeveloper label contains "Desenvolvedor"', () => {
    expect(pt.Main.Home.softwareDeveloper).toContain("Desenvolvedor");
    expect(en.Main.Home.softwareDeveloper).not.toContain("Desenvolvedor");
  });

  it("timeline items share ids, order and links across locales", () => {
    const shape = (items: typeof en.Main.Experiences.timelineData) =>
      items.map(({ id, order, titleHref }) => ({ id, order, titleHref }));
    expect(shape(pt.Main.Experiences.timelineData)).toEqual(shape(en.Main.Experiences.timelineData));
  });

  it.each([
    ["en", en],
    ["pt", pt],
  ])("%s timeline items have unique ids, valid order values and https links", (_locale, messages) => {
    const items = messages.Main.Experiences.timelineData;
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    for (const item of items) {
      expect(["left-timeline", "right-timeline"]).toContain(item.order);
      expect(new URL(item.titleHref).protocol).toBe("https:");
      expect(item.paragraphs.length).toBeGreaterThan(0);
    }
  });

  it("metadataBaseUrl points to the matching locale", () => {
    expect(en.Metadata.metadataBaseUrl).toBe("https://godinhojoao.com/en");
    expect(pt.Metadata.metadataBaseUrl).toBe("https://godinhojoao.com/pt");
  });
});
