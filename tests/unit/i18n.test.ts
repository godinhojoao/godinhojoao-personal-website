import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "../../translations/en.json";
import pt from "../../translations/pt.json";

const notFound = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});

vi.mock("next/navigation", () => ({ notFound: () => notFound() }));
// getRequestConfig is an identity wrapper; expose the inner callback so we can call it.
vi.mock("next-intl/server", () => ({ getRequestConfig: (fn: unknown) => fn }));
const createMiddleware = vi.fn((options: unknown) => ({ options }));
vi.mock("next-intl/middleware", () => ({ default: (options: unknown) => createMiddleware(options) }));

type RequestConfig = (params: { requestLocale: Promise<string | undefined> }) => Promise<{
  locale: string;
  messages: unknown;
}>;

describe("src/i18n.ts request config", () => {
  beforeEach(() => {
    notFound.mockClear();
  });

  it.each([
    ["en", en],
    ["pt", pt],
  ])("loads %s messages", async (locale, messages) => {
    const { default: getConfig } = (await import("@/i18n")) as unknown as { default: RequestConfig };
    await expect(getConfig({ requestLocale: Promise.resolve(locale) })).resolves.toEqual({ locale, messages });
    expect(notFound).not.toHaveBeenCalled();
  });

  it.each(["es", "EN", "", undefined])("calls notFound() for unsupported locale %j", async (locale) => {
    const { default: getConfig } = (await import("@/i18n")) as unknown as { default: RequestConfig };
    await expect(getConfig({ requestLocale: Promise.resolve(locale) })).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalledOnce();
  });
});

describe("src/proxy.ts (next-intl middleware)", () => {
  it("supports en + pt with en as default and only matches localized paths", async () => {
    const proxy = await import("@/proxy");
    expect(createMiddleware).toHaveBeenCalledWith({ locales: ["en", "pt"], defaultLocale: "en", alternateLinks: false });
    expect(proxy.config).toEqual({ matcher: ["/", "/(pt|en)/:path*"] });
  });
});
