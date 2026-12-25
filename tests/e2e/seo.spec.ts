import { expect, test, type APIRequestContext } from "@playwright/test";
import sharp from "sharp";
import en from "../../translations/en.json";
import pt from "../../translations/pt.json";
import { fillYears } from "../../src/lib/site";

const SITE = "https://godinhojoao.com";
const locales = [
  { locale: "en", messages: en },
  { locale: "pt", messages: pt },
] as const;

/** Fetches a production URL from the local server (metadata always points at https://godinhojoao.com). */
const getLocal = (request: APIRequestContext, absoluteUrl: string) => {
  const url = new URL(absoluteUrl);
  expect(url.origin).toBe(SITE);
  return request.get(url.pathname + url.search);
};

async function imageInfo(body: Buffer) {
  const { width, height, format } = await sharp(body).metadata();
  return { width, height, format };
}

// Search engines, AI crawlers and link-preview bots. None of them should need JavaScript to see the
// metadata or the content, and every one must get the tags inside the initial <head>.
const CRAWLERS = {
  Googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  GPTBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)",
  ClaudeBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
  PerplexityBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
  Twitterbot: "Twitterbot/1.0",
  facebookexternalhit: "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  LinkedInBot: "LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)",
};

for (const [bot, userAgent] of Object.entries(CRAWLERS)) {
  test.describe(`as ${bot} (no JavaScript)`, () => {
    test.use({ userAgent, javaScriptEnabled: false });

    for (const { locale, messages } of locales) {
      test(`/${locale} has complete metadata in the initial <head>`, async ({ page }) => {
        await page.goto(`/${locale}`);
        const head = page.locator("head");
        const meta = (selector: string) => head.locator(selector).first();
        const description = fillYears(messages.Metadata.description);

        await expect(page).toHaveTitle(messages.Metadata.title);
        await expect(meta('meta[name="description"]')).toHaveAttribute("content", description);
        await expect(meta('link[rel="canonical"]')).toHaveAttribute("href", `${SITE}/${locale}`);
        await expect(meta('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", `${SITE}/en`);
        await expect(meta('link[rel="alternate"][hreflang="pt"]')).toHaveAttribute("href", `${SITE}/pt`);
        await expect(meta('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", SITE);
        await expect(meta('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
        await expect(meta('meta[name="googlebot"]')).toHaveAttribute("content", /max-image-preview:large/);

        await expect(meta('meta[property="og:type"]')).toHaveAttribute("content", "profile");
        await expect(meta('meta[property="og:url"]')).toHaveAttribute("content", `${SITE}/${locale}`);
        await expect(meta('meta[property="og:title"]')).toHaveAttribute("content", messages.Metadata.title);
        await expect(meta('meta[property="og:description"]')).toHaveAttribute("content", description);
        await expect(meta('meta[property="og:site_name"]')).toHaveAttribute("content", "João Godinho");
        await expect(meta('meta[property="og:image"]')).toHaveAttribute(
          "content",
          new RegExp(`^${SITE}/${locale}/opengraph-image/card\\?`),
        );
        await expect(meta('meta[property="og:image:alt"]')).toHaveAttribute("content", messages.Metadata.ogImageAlt);
        await expect(meta('meta[property="og:image:width"]')).toHaveAttribute("content", "1200");
        await expect(meta('meta[property="og:image:height"]')).toHaveAttribute("content", "630");
        await expect(meta('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
        await expect(meta('meta[name="twitter:image"]')).toHaveAttribute("content", /\/opengraph-image\/card\?/);
        await expect(meta('link[rel="apple-touch-icon"]')).toHaveAttribute("href", /^\/apple-icon/);
        await expect(meta('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
      });
    }

    test("/en has every section's content in the HTML", async ({ page }) => {
      await page.goto("/en");
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(`${en.Main.Home.hello} João Godinho, ${en.Main.Home.softwareDeveloper}.`);
      for (const job of en.Main.Experiences.timelineData) {
        await expect(page.locator("#experiences h3", { hasText: job.title }).first()).toBeAttached();
      }
      await expect(page.locator('#contacts a[href="mailto:godinhojoao2003@gmail.com"]')).toBeAttached();
      // The blog renders in place (no next/dynamic "Loading..." fallback, no hidden streamed copy).
      await expect(page.locator("main > section#blog")).toBeAttached();
      await expect(page.getByText("Loading...", { exact: true })).toHaveCount(0);

      const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
      expect(ld["@graph"].map((node: { "@type": string }) => node["@type"])).toEqual(["WebSite", "ProfilePage", "Person"]);
    });
  });
}

test.describe("link preview images", () => {
  for (const { locale } of locales) {
    test(`/${locale} og:image is a 1200x630 JPEG small enough for every app`, async ({ page, request }) => {
      await page.goto(`/${locale}`);
      const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
      const res = await getLocal(request, ogImage!);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toBe("image/jpeg");
      const body = await res.body();
      // WhatsApp skips preview images above ~300 KB; Facebook/LinkedIn/X allow far more.
      expect(body.length).toBeLessThan(300 * 1024);
      expect(await imageInfo(body)).toEqual({ width: 1200, height: 630, format: "jpeg" });
    });
  }

  // [path, size, whether the corner is transparent]. iOS rounds the apple icon itself and paints transparent corners
  // black, so that one must be a full square; the others have their own rounded corners.
  for (const [path, px, roundedCorners] of [
    ["/icon/192", 192, true],
    ["/icon/512", 512, true],
    ["/apple-icon", 180, false],
  ] as const) {
    test(`${path} is a ${px}px PNG icon${roundedCorners ? " with transparent corners" : ", full square for iOS"}`, async ({ request }) => {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toBe("image/png");
      const body = await res.body();
      expect(await imageInfo(body)).toEqual({ width: px, height: px, format: "png" });
      const { data } = await sharp(body).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const cornerAlpha = data[3];
      expect(cornerAlpha).toBe(roundedCorners ? 0 : 255);
    });
  }
});

test.describe("crawler files", () => {
  test("robots.txt allows everything, names AI crawlers and points to the sitemap", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toMatch(/^User-Agent: \*\nAllow: \/\n/);
    for (const bot of ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
      expect(body).toContain(`User-Agent: ${bot}\n`);
    }
    expect(body).not.toMatch(/disallow/i);
    expect(body).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });

  test("sitemap.xml lists both locales with hreflang alternates and images", async ({ request }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("xml");
    const xml = await res.text();
    for (const locale of ["en", "pt"]) expect(xml).toContain(`<loc>${SITE}/${locale}</loc>`);
    expect(xml.match(/<xhtml:link rel="alternate" hreflang="x-default" href="https:\/\/godinhojoao.com\/" \/>/g)).toHaveLength(2);
    expect(xml).toContain(`<image:loc>${SITE}/images/myself.jpeg</image:loc>`);
  });

  test("manifest.webmanifest is valid and its icons load", async ({ request }) => {
    const res = await request.get("/manifest.webmanifest");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/manifest+json");
    const manifest = await res.json();
    expect(manifest).toMatchObject({ short_name: "João Godinho", start_url: "/", display: "standalone" });
    for (const icon of manifest.icons) expect((await request.get(icon.src)).status(), icon.src).toBe(200);
  });

  test("llms.txt summarizes the site for AI assistants", async ({ request }) => {
    const res = await request.get("/llms.txt");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toBe("text/plain; charset=utf-8");
    const body = await res.text();
    expect(body.startsWith(`# João Godinho: ${en.Metadata.jobTitle}\n\n> `)).toBe(true);
    expect(body).toContain("godinhojoao2003@gmail.com");
    expect(body).not.toContain("{YEARS_");
  });

  test("hreflang never comes from a host-dependent Link header", async ({ request }) => {
    // next-intl would build it from the request host; <head> and the sitemap always use godinhojoao.com.
    for (const headers of [{}, { "X-Forwarded-Host": "evil.com" }] as Record<string, string>[]) {
      expect((await request.get("/en", { headers })).headers()["link"] ?? "").not.toContain("hreflang");
    }
  });
});
