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

    test('blog shows 2 posts and "see more" reveals 2 more', async ({ page }) => {
      await open(page, `/${locale}`);
      const cards = page.locator("#blog h3");
      const seeMore = page.locator("#blog").getByRole("button", { name: messages.Main.Blog.seeMore });

      const initial = await cards.count();
      expect(initial).toBeLessThanOrEqual(2);
      test.skip(!(await seeMore.isVisible()), "dev.to returned 2 posts or fewer; nothing to expand");

      await seeMore.click();
      await expect(cards).not.toHaveCount(initial);
      expect(await cards.count()).toBeLessThanOrEqual(initial + 2);
      await expect(page.locator("#blog").getByRole("link", { name: messages.Main.Blog.readMore }).first()).toHaveAttribute(
        "target",
        "_blank",
      );
    });
  });
}

test("language switcher toggles between English and Portuguese", async ({ page }) => {
  await open(page, "/en");
  await page.getByRole("link", { name: "pt-BR" }).click();
  await expect(page).toHaveURL(/\/pt$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.locator("#about h2")).toHaveText(pt.Main.About.welcome);

  // The flag image links to the other locale
  await page.getByRole("link", { name: pt.Main.Home.flagImageAltText }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
  await expect(page.locator("#about h2")).toHaveText(en.Main.About.welcome);
});
