import { expect, test } from "@playwright/test";

test.describe("routing", () => {
  test("/ redirects to /en (307)", async ({ request }) => {
    const res = await request.get("/", { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers().location).toBe("/en");
  });

  test("trailing slash is removed (308)", async ({ request }) => {
    const res = await request.get("/en/", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers().location).toBe("/en");
  });

  for (const path of ["/es", "/does-not-exist"]) {
    test(`unsupported locale ${path} redirects to /en`, async ({ request }) => {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status()).toBe(307);
      expect(res.headers().location).toBe("/en");
    });
  }

  test("unknown page inside a locale returns 404", async ({ request }) => {
    const res = await request.get("/pt/anything");
    expect(res.status()).toBe(404);
  });

  for (const locale of ["en", "pt"]) {
    test(`/${locale} returns 200 HTML`, async ({ request }) => {
      const res = await request.get(`/${locale}`);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain("text/html");
    });
  }
});

test.describe("static files", () => {
  test("robots.txt allows everything and points to the sitemap", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain("User-agent: *");
    expect(body).toContain("Allow: /");
    expect(body).toContain("Sitemap: https://godinhojoao.com/sitemap.xml");
  });

  test("sitemap index and sitemap list both locales", async ({ request }) => {
    const index = await request.get("/sitemap.xml");
    expect(index.status()).toBe(200);
    expect(await index.text()).toContain("<loc>https://godinhojoao.com/sitemap-0.xml</loc>");

    const sitemap = await (await request.get("/sitemap-0.xml")).text();
    expect(sitemap).toContain("<loc>https://godinhojoao.com/en</loc>");
    expect(sitemap).toContain("<loc>https://godinhojoao.com/pt</loc>");
  });

  for (const path of ["/favicon.ico", "/images/myself.jpeg", "/images/en.png", "/images/pt.png", "/icons/github-light-icon.svg"]) {
    test(`serves ${path}`, async ({ request }) => {
      expect((await request.get(path)).status()).toBe(200);
    });
  }
});
