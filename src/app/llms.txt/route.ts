import { buildLlmsTxt } from "@/lib/llmsTxt";

// Built once at build time, like the sitemap; it only changes when the translations change.
export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
