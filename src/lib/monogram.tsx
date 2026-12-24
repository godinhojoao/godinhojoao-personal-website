import { ImageResponse } from "next/og";
import { ogFonts } from "./ogFonts";

/** "JG" monogram in the site's colors, used for the app icons (matches favicon.ico). */
export function monogram(px: number) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#091a41",
          backgroundImage: "radial-gradient(circle at 30% 20%, rgba(0, 79, 255, 0.65), transparent 70%)",
          color: "#ffffff",
          fontFamily: "Inter",
          fontWeight: 700,
          fontSize: Math.round(px * 0.46),
          letterSpacing: -Math.round(px * 0.02),
        }}
      >
        J<span style={{ color: "#7ea2ff" }}>G</span>
      </div>
    ),
    { width: px, height: px, fonts: ogFonts },
  );
}
