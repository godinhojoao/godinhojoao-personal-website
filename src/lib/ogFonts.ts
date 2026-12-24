import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Inter for the generated images (social card, app icons): next/og only bundles Geist Regular, which has no
// bold weight, and the site's monospace system font can't be embedded.
// Read once per server instance; the images that use them are prerendered at build time.
const fontsDir = join(process.cwd(), "assets/fonts");
const [interRegular, interBold] = await Promise.all([
  readFile(join(fontsDir, "Inter-Regular.ttf")),
  readFile(join(fontsDir, "Inter-Bold.ttf")),
]);

export const ogFonts = [
  { name: "Inter", data: interRegular, weight: 400 as const, style: "normal" as const },
  { name: "Inter", data: interBold, weight: 700 as const, style: "normal" as const },
];
