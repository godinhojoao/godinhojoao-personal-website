import { BlogPost } from "./types/BlogPost";

const DEV_TO_ARTICLES_URL = "https://dev.to/api/articles?username=godinhojoao";
const REQUEST_TIMEOUT_MS = 5000;
// Visitors share one dev.to response for 30s: faster pages and no dev.to rate limits, while new articles
// still show up within ~30s. Next only caches HTTP 200 responses, so errors are never kept.
export const DEV_TO_CACHE_SECONDS = 30;

export const fetchStaticData = {
  async blogPosts(): Promise<BlogPost[]> {
    try {
      // dev.to is an external service: a slow, failing or unexpected response must not break the page.
      const response = await fetch(DEV_TO_ARTICLES_URL, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        next: { revalidate: DEV_TO_CACHE_SECONDS },
      });
      if (!response.ok) {
        throw new Error(`dev.to responded with HTTP ${response.status}`);
      }
      const blogPosts: unknown = await response.json();
      if (!Array.isArray(blogPosts)) {
        throw new Error("Unexpected dev.to response: expected an array of articles");
      }
      return blogPosts as BlogPost[];
    } catch (error) {
      console.error("Error fetching data:", error);
      return [];
    }
  },
};
