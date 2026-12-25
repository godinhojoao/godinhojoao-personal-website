import type { MetadataRoute } from "next";
import en from "../../translations/en.json";
import { PERSON, THEME_COLOR, fillYears } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${PERSON.name} | ${en.Metadata.jobTitle}`,
    short_name: PERSON.name,
    description: fillYears(en.Metadata.description),
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    lang: "en-US",
    dir: "ltr",
    categories: ["business", "productivity"],
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    icons: [
      { src: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
