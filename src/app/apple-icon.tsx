import { appIcon } from "@/lib/appIcon";

// iOS home-screen icon: a full square, because iOS rounds the corners itself.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return appIcon(size.width, "full");
}
