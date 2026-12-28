import { expect, test, type Page } from "@playwright/test";
import en from "../../translations/en.json";
import pt from "../../translations/pt.json";
import { fillYears } from "../../src/lib/site";

const SECTIONS = ["home", "about", "experiences", "contacts", "blog"] as const;
const locales = [
  { locale: "en", messages: en, htmlLang: "en-US" },
  { locale: "pt", messages: pt, htmlLang: "pt-BR" },
] as const;

/**
 * Opens a page and waits until it is fully rendered.
 *
 * BlogSection used to be loaded with `next/dynamic`, which streamed it behind a "Loading..." fallback
 * that React could swap in *after* the `load` event. It's a plain import now, but waiting for the
 * visible #blog section (and no fallback) keeps every test on the final layout if that ever changes.
 */
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("section#blog")).toBeVisible();
  await expect(page.getByText("Loading...", { exact: true })).toHaveCount(0);
}

/** Collects console errors and uncaught exceptions for the lifetime of the page. */
function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

/**
 * Forces every image to load, waits until they all settle and returns the ones that failed.
 *
 * Lazy images only load once they get near the viewport. The last icons of the skills slider sit
 * in an `overflow: hidden` strip and only come into view at some point of the CSS animation, so
 * whether they have loaded depends on scroll position + timing. This check is about every image URL
 * resolving (local files, the optimizer, dev.to covers), not about lazy loading, so switch them to
 * eager. On a cold `.next/cache/images` the optimizer must fetch and resize the covers first.
 */
async function brokenImages(page: Page) {
  await page.evaluate(() => document.querySelectorAll("img").forEach((img) => (img.loading = "eager")));
  await expect
    .poll(
      () =>
        page.evaluate(() =>
          Array.from(document.images)
            .filter((img) => !img.complete)
            .map((img) => img.getAttribute("src")),
        ),
      { message: "images still loading", timeout: 60_000 },
    )
    .toEqual([]);
  return page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => img.naturalWidth === 0)
      .map((img) => img.currentSrc || img.src),
  );
}

const activeNavLink = (page: Page) => page.locator("header a.bg-\\[\\#1244b1\\]");

for (const { locale, messages, htmlLang } of locales) {
  test.describe(`/${locale}`, () => {
    test("has the right language, metadata and structured data", async ({ page }) => {
      await open(page, `/${locale}`);
      await expect(page.locator("html")).toHaveAttribute("lang", htmlLang);
      await expect(page).toHaveTitle(messages.Metadata.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", fillYears(messages.Metadata.description));
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", messages.Metadata.title);
      await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "João Godinho");
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://godinhojoao.com/${locale}`);

      const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
      expect(jsonLd["@graph"]).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ "@type": "Person", name: "João Godinho", url: "https://godinhojoao.com/" }),
          expect.objectContaining({ "@type": "ProfilePage", url: `https://godinhojoao.com/${locale}` }),
        ]),
      );
    });

    test("renders every section with translated content and no console errors", async ({ page }) => {
      const errors = trackErrors(page);
      await open(page, `/${locale}`);

      for (const id of SECTIONS) await expect(page.locator(`section#${id}`)).toBeAttached();
      await expect(page.locator("#home h1")).toContainText(`João Godinho, ${messages.Main.Home.softwareDeveloper}.`);
      await expect(page.locator("#home p").first()).not.toContainText("{YEARS_");
      await expect(page.locator("#about h2")).toHaveText(messages.Main.About.welcome);
      await expect(page.locator("#experiences h3")).toHaveText(messages.Main.Experiences.timelineData.map((i) => i.title));
      await expect(page.locator("#contacts h2")).toHaveText(messages.Main.Contacts.infos);
      await expect(page.locator("footer")).toContainText(`© ${new Date().getFullYear()} ${messages.Footer.allRightsReserved}`);

      expect(errors).toEqual([]);
    });

    test("loads every image (local, optimized and dev.to covers)", async ({ page }) => {
      test.setTimeout(90_000);
      await open(page, `/${locale}`);
      expect(await brokenImages(page)).toEqual([]);
    });

    test("header links navigate to sections and become active", async ({ page }) => {
      await open(page, `/${locale}`);
      await expect(activeNavLink(page)).toHaveText(messages.Header.home);

      await page.locator("header").getByRole("link", { name: messages.Header.about }).click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/?#about$`));
      await expect(activeNavLink(page)).toHaveText(messages.Header.about);
      await expect(page.locator("#about")).toBeInViewport();
    });

    test("highlights the section currently scrolled into", async ({ page }) => {
      await open(page, `/${locale}`);
      for (const id of SECTIONS) {
        await page.evaluate((sectionId) => {
          const el = document.getElementById(sectionId)!;
          window.scrollTo({ top: el.offsetTop + 5, behavior: "instant" });
        }, id);
        await expect(activeNavLink(page)).toHaveText(messages.Header[id]);
      }
    });

    test("blog renders every post (no See more) and fades each one in on scroll", async ({ page }) => {
      await open(page, `/${locale}`);
      const blog = page.locator("#blog");
      const cards = blog.locator("article");
      await expect(blog.getByRole("button")).toHaveCount(0);

      const count = await cards.count();
      test.skip(count === 0, "dev.to returned no posts");
      await expect(blog.getByRole("link", { name: messages.Main.Blog.readMore })).toHaveCount(count);
      await expect(blog.getByRole("link", { name: messages.Main.Blog.readMore }).first()).toHaveAttribute("target", "_blank");

      // The last card starts below the fold, hidden; scrolling to it reveals it
      const last = cards.last();
      await expect(last).not.toHaveClass(/is-revealed/);
      await last.scrollIntoViewIfNeeded();
      await expect(last).toHaveClass(/is-revealed/);
      await expect(last).toHaveCSS("opacity", "1");
    });
  });
}

test("downloads no other pages in the background (no link prefetching)", async ({ page }) => {
  const prefetches: string[] = [];
  page.on("request", (req) => req.url().includes("_rsc=") && prefetches.push(req.url()));
  await open(page, "/en");
  await page.waitForLoadState("networkidle");
  expect(prefetches).toEqual([]);
});

// The pampa drawings (2026-12-28). The owner's prototype wasn't fully responsive: on wide screens the landscape was
// cropped at the top (the umbu lost its canopy) and on phones the Southern Cross fell outside the sky.
test.describe("pampa drawings fit every screen", () => {
  for (const width of [320, 390, 768, 1024, 1280, 1440, 1920, 2560]) {
    test(`at ${width}px: umbu whole and on screen, Southern Cross clear of the menu and heading, no overflow`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === "mobile", "widths are set explicitly");
      await page.setViewportSize({ width, height: width < 768 ? 800 : 900 });
      for (const locale of ["en", "pt"]) {
        await open(page, `/${locale}`);
        const geometry = await page.evaluate(() => {
          const box = (el: Element) => el.getBoundingClientRect();
          const overlaps = (a: DOMRect, b: DOMRect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
          const scene = box(document.querySelector(".hero-scene")!);
          // The hero's main umbu is the largest one
          const umbu = [...document.querySelectorAll(".hero-scene .pampa-umbu")].map(box).sort((a, b) => b.width - a.width)[0];
          const cross = box(document.querySelector(".southern-cross")!);
          const heading = document.createRange();
          heading.selectNodeContents(document.querySelector("h1")!);
          const main = document.querySelector("main")!;
          return {
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            // <main> has overflow-x: hidden, so anything poking out of it makes it a nested scroller (once: a 1px
            // overlap at the end of the blog, which also made axe skip the hero and fail the menu's contrast)
            mainScrolls: main.scrollHeight > main.clientHeight,
            umbuCutAtTop: umbu.top < scene.top - 0.5,
            umbuOffScreen: umbu.left < 0 || umbu.right > window.innerWidth,
            crossOverMenu: overlaps(cross, box(document.querySelector(".glass-nav")!)),
            crossOverHeading: [...heading.getClientRects()].some((line) => overlaps(line, cross)),
          };
        });
        expect(geometry, locale).toEqual({
          overflow: 0,
          mainScrolls: false,
          umbuCutAtTop: false,
          umbuOffScreen: false,
          crossOverMenu: false,
          crossOverHeading: false,
        });
      }
    });
  }
});

test("404 page shows the logo, fits the first screen and leads back home", async ({ page }) => {
  await page.goto("/en2");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  const logo = page.getByRole("img", { name: "João Godinho" });
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);

  const home = page.getByRole("link", { name: "Home", exact: true });
  const box = (await home.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);

  await home.click();
  await expect(page).toHaveURL(/\/en$/); // Playwright's browser asks for English
});

// Regression: the CSS minifier kept only `-webkit-backdrop-filter` when it came after `backdrop-filter`, so Chrome
// drew no blur and the hero heading showed through the menu, sharp, when scrolled under it (reported on mobile).
test("the menu and the experience cards blur what scrolls behind them", async ({ page }) => {
  await open(page, "/en");
  const nav = page.locator(".glass-nav");
  const navBottom = (await nav.boundingBox())!.y + (await nav.boundingBox())!.height;
  const h1Top = (await page.getByRole("heading", { level: 1 }).boundingBox())!.y;
  await page.evaluate((y) => window.scrollTo(0, y), h1Top - navBottom + 20); // the heading's first line now under the menu

  await expect(nav).toHaveCSS("backdrop-filter", "blur(20px) saturate(1.7)");
  await expect(page.locator(".role").first()).toHaveCSS("backdrop-filter", "blur(6px)");
});

test("language switcher toggles between English and Portuguese", async ({ page }) => {
  await open(page, "/en");
  await page.getByRole("link", { name: "pt-BR" }).click();
  await expect(page).toHaveURL(/\/pt$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.locator("#about h2")).toHaveText(pt.Main.About.welcome);

  await expect(page.getByRole("link", { name: "pt-BR" })).toHaveAttribute("aria-current", "page");

  await page.getByRole("link", { name: "en-US" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
  await expect(page.locator("#about h2")).toHaveText(en.Main.About.welcome);
});
