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

test.describe("security", () => {
  test("sends hardening headers and hides the framework", async ({ request }) => {
    const headers = (await request.get("/en")).headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'self'");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();
  });

  for (const path of ["//evil.com", "/.//evil.com", "/en//evil.com", "/%5Cevil.com", "/%2F%2Fevil.com"]) {
    test(`no open redirect via ${path}`, async ({ request }) => {
      const location = (await request.get(path, { maxRedirects: 0 })).headers().location;
      if (location) expect(location).toMatch(/^\/(?![/\\])/); // same-origin path, never //host or /\host
    });
  }

  test("redirects ignore a forged X-Forwarded-Host", async ({ request }) => {
    const res = await request.get("/", { maxRedirects: 0, headers: { "X-Forwarded-Host": "evil.com" } });
    expect(res.headers().location).toBe("/en");
  });

  test("middleware cannot be skipped with x-middleware-subrequest (CVE-2025-29927)", async ({ request }) => {
    for (const value of ["middleware:middleware:middleware:middleware:middleware", "src/proxy:src/proxy:src/proxy:src/proxy:src/proxy"]) {
      const res = await request.get("/", { maxRedirects: 0, headers: { "x-middleware-subrequest": value } });
      expect(res.status()).toBe(307);
      expect(res.headers().location).toBe("/en");
    }
  });

  for (const url of [
    "https://evil.com/x.png",
    "http://169.254.169.254/latest/meta-data/",
    "https://media.dev.to.evil.com/x.png",
    "https://media2.dev.to@evil.com/x.png",
    "file:///etc/passwd",
  ]) {
    test(`image optimizer refuses ${url}`, async ({ request }) => {
      const res = await request.get(`/_next/image?url=${encodeURIComponent(url)}&w=64&q=75`);
      expect(res.status()).toBe(400);
    });
  }

  for (const path of ["/.env", "/package.json", "/.git/config", "/next.config.js", "/src/i18n.ts", "/translations/en.json"]) {
    test(`does not serve ${path}`, async ({ request }) => {
      expect((await request.get(path, { maxRedirects: 0 })).status()).not.toBe(200);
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
