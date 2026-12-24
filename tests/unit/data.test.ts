import { describe, expect, it, vi } from "vitest";
import { fetchStaticData } from "@/app/[locale]/fetchStaticData";
import { getCurrentTranslations } from "@/app/[locale]/utils/getCurrentTranslations";
import en from "../../translations/en.json";
import pt from "../../translations/pt.json";

const DEV_TO_URL = "https://dev.to/api/articles?username=godinhojoao";

const jsonResponse = (body: unknown, status = 200) =>
  ({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) }) as Response;

describe("fetchStaticData.blogPosts", () => {
  it("fetches the dev.to articles of godinhojoao (5s timeout, cached 30s) and returns them", async () => {
    const posts = [{ title: "Post", url: "https://dev.to/x", cover_image: "", tags: "a", description: "d" }];
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(posts));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchStaticData.blogPosts()).resolves.toEqual(posts);
    expect(fetchMock).toHaveBeenCalledWith(DEV_TO_URL, { signal: expect.any(AbortSignal), next: { revalidate: 30 } });
  });

  it("returns [] and logs when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(fetchStaticData.blogPosts()).resolves.toEqual([]);
    expect(consoleError).toHaveBeenCalledWith("Error fetching data:", expect.any(Error));
  });

  it("returns [] when the response is not valid JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 200, json: () => Promise.reject(new SyntaxError("bad json")) }));
    vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(fetchStaticData.blogPosts()).resolves.toEqual([]);
  });

  // Untrusted upstream: an error payload used to reach BlogSection and crash it on `.slice`.
  it.each([
    ["HTTP 429 with a JSON error body", jsonResponse({ error: "Rate limit reached", status: 429 }, 429)],
    ["HTTP 500", jsonResponse([], 500)],
    ["HTTP 200 with an object instead of an array", jsonResponse({ error: "unexpected" })],
    ["HTTP 200 with null", jsonResponse(null)],
  ])("returns [] for %s", async (_case, response) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(fetchStaticData.blogPosts()).resolves.toEqual([]);
    expect(consoleError).toHaveBeenCalledOnce();
  });

  it("gives up after 5 seconds instead of hanging the page", async () => {
    // AbortSignal.timeout runs on Node's internal timers (fake timers can't drive it), so hand out a
    // signal we control and fire the timeout ourselves.
    const controller = new AbortController();
    const timeoutSpy = vi.spyOn(AbortSignal, "timeout").mockReturnValue(controller.signal);
    vi.spyOn(console, "error").mockImplementation(() => {});
    // A fetch that never answers on its own and only rejects when its signal aborts.
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_url: string, init: RequestInit) =>
          new Promise((_resolve, reject) => init.signal?.addEventListener("abort", () => reject(init.signal?.reason))),
      ),
    );

    const result = fetchStaticData.blogPosts();
    expect(timeoutSpy).toHaveBeenCalledWith(5000);

    controller.abort(new DOMException("The operation was aborted due to timeout", "TimeoutError"));
    await expect(result).resolves.toEqual([]);
  });
});

describe("getCurrentTranslations", () => {
  it("returns English messages for en", async () => {
    await expect(getCurrentTranslations("en")).resolves.toBe(en);
  });

  it("returns Portuguese messages for pt", async () => {
    await expect(getCurrentTranslations("pt")).resolves.toBe(pt);
  });

  it("falls back to Portuguese for any other value (current behaviour)", async () => {
    await expect(getCurrentTranslations("es")).resolves.toBe(pt);
  });
});
