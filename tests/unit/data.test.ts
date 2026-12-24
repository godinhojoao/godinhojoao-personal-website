import { describe, expect, it, vi } from "vitest";
import { fetchStaticData } from "@/app/[locale]/fetchStaticData";
import { getCurrentTranslations } from "@/app/[locale]/utils/getCurrentTranslations";
import en from "../../translations/en.json";
import pt from "../../translations/pt.json";

describe("fetchStaticData.blogPosts", () => {
  it("fetches the dev.to articles of godinhojoao and returns them", async () => {
    const posts = [{ title: "Post", url: "https://dev.to/x", cover_image: "", tags: "a", description: "d" }];
    const fetchMock = vi.fn().mockResolvedValue({ json: () => Promise.resolve(posts) });
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchStaticData.blogPosts()).resolves.toEqual(posts);
    expect(fetchMock).toHaveBeenCalledWith("https://dev.to/api/articles?username=godinhojoao");
  });

  it("returns [] and logs when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(fetchStaticData.blogPosts()).resolves.toEqual([]);
    expect(consoleError).toHaveBeenCalledWith("Error fetching data:", expect.any(Error));
  });

  it("returns [] when the response is not valid JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: () => Promise.reject(new SyntaxError("bad json")) }));
    vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(fetchStaticData.blogPosts()).resolves.toEqual([]);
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
