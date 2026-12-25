import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

// The JG app icon is drawn once, as SVG, in assets/icon/ (same artwork as src/app/favicon.ico):
//   app-icon.svg       rounded corners with a transparent outside (browser tabs, PWA install)
//   app-icon-full.svg  full square, for iOS, which rounds the corners itself (it would turn transparent corners black)
// Read once per server instance; the icons are prerendered at build time.
const iconDir = join(process.cwd(), "assets/icon");
const [rounded, full] = await Promise.all([
  readFile(join(iconDir, "app-icon.svg")),
  readFile(join(iconDir, "app-icon-full.svg")),
]);

/** The icon as a `px` x `px` PNG response. */
export async function appIcon(px: number, shape: "rounded" | "full" = "rounded") {
  // The SVG is 64 units wide: render it at the density that gives exactly `px` pixels, so nothing is upscaled.
  const png = await sharp(shape === "full" ? full : rounded, { density: (72 * px) / 64 })
    .resize(px, px)
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
