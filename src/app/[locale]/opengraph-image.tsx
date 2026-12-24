import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getCurrentTranslations } from "./utils/getCurrentTranslations";
import { ogFonts } from "@/lib/ogFonts";
import { DEFAULT_LOCALE, LOCALES, PERSON, SITE_URL, isLocale } from "@/lib/site";

// Social preview (Open Graph / X / LinkedIn / WhatsApp / Slack…) for /en and /pt, prerendered at build.
export const size = { width: 1200, height: 630 };
// JPEG keeps the card around 100 KB (the PNG is ~450 KB); some apps, e.g. WhatsApp, drop large preview images.
export const contentType = "image/jpeg";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateImageMetadata({ params }: { params: Promise<{ locale: string }> | { locale: string } }) {
  const { locale } = await params;
  const t = await getCurrentTranslations(isLocale(locale) ? locale : DEFAULT_LOCALE);
  return [{ id: "card", alt: t.Metadata.ogImageAlt, size, contentType }];
}

const photo = await readFile(join(process.cwd(), "public", PERSON.photo.path));
const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

const SKILL_CHIPS = ["Node.js", "TypeScript", "React", "Next.js", "AWS", "Azure"];

export default async function OpengraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getCurrentTranslations(isLocale(locale) ? locale : DEFAULT_LOCALE);

  const png = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#091a41",
          backgroundImage:
            "radial-gradient(circle at 12% 18%, rgba(0, 79, 255, 0.55), transparent 45%), radial-gradient(circle at 88% 92%, rgba(128, 140, 255, 0.45), transparent 50%)",
          fontFamily: "Inter",
          color: "#ffffff",
          padding: "64px 72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", width: "100%", gap: 64 }}>
          <div
            style={{
              display: "flex",
              flexShrink: 0,
              width: 340,
              height: 340,
              borderRadius: 9999,
              padding: 8,
              backgroundImage: "linear-gradient(135deg, #004fff, #808cff)",
              boxShadow: "0 20px 60px rgba(0, 79, 255, 0.45)",
            }}
          >
            <img src={photoSrc} width={324} height={324} alt="" style={{ borderRadius: 9999, objectFit: "cover" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", width: 652 }}>
            <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>{PERSON.name}</div>
            <div style={{ marginTop: 14, fontSize: 40, fontWeight: 700, color: "#7ea2ff", lineHeight: 1.15 }}>
              {t.Metadata.jobTitle}
            </div>
            <div style={{ marginTop: 22, fontSize: 28, color: "#d6e0ff" }}>{t.Metadata.ogImageTagline}</div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 30 }}>
              {SKILL_CHIPS.map((skill) => (
                <div
                  key={skill}
                  style={{
                    display: "flex",
                    fontSize: 20,
                    padding: "7px 15px",
                    borderRadius: 9999,
                    border: "1.5px solid rgba(169, 194, 247, 0.55)",
                    backgroundColor: "rgba(2, 0, 38, 0.35)",
                    color: "#e8eeff",
                  }}
                >
                  {skill}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            bottom: 40,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#d6e0ff" }}>
            <div style={{ width: 12, height: 12, borderRadius: 9999, backgroundColor: "#22c55e" }} />
            {t.Metadata.ogImageCta}
          </div>
          <div style={{ fontWeight: 700, color: "#ffffff" }}>{SITE_URL.replace("https://", "")}</div>
        </div>
      </div>
    ),
    { ...size, fonts: ogFonts },
  );
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer()))
    .jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": contentType } });
}
