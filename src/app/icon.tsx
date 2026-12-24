import { monogram } from "@/lib/monogram";

// PNG icons for Android / PWA install and search results (favicon.ico stays for legacy browsers).
const SIZES = [192, 512];

export function generateImageMetadata() {
  return SIZES.map((px) => ({ id: String(px), size: { width: px, height: px }, contentType: "image/png" }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  return monogram(Number(await id));
}
