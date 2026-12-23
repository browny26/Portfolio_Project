import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

/**
 * OG card generated at build time, one per locale. Route-nested at
 * `app/[lang]/opengraph-image.tsx` so Next.js's file-based metadata pipeline
 * auto-attaches the right one for whichever locale the URL is in.
 *
 * Set on the site's own gradient. That is a WebP, which `next/og` cannot read:
 * `gradient-share.jpg` is the same picture, cropped to the card.
 */

export const alt = "Luisa Cerin Ogbeiwi — Software & AI Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export const dynamicParams = false;

/** Without its own, the layout's is ignored and every request draws the card. */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const t = isLocale(lang)
    ? await getDictionary(lang)
    : await getDictionary("it");
  const gradient = await readFile(
    join(process.cwd(), "public/imgs/home/gradient-share.jpg"),
    "base64",
  );

  const card = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundImage: `url(data:image/jpeg;base64,${gradient})`,
          backgroundSize: "1200px 630px",
          color: "#eef4ff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px 96px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 24,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "#dbe7ff",
            display: "flex",
            alignItems: "center",
            gap: 28,
          }}
        >
          <svg width="72" height="75" viewBox="9 5 84.5 88" fill="#eef4ff">
            <path d="M35 5C47 5 52 14 48 26L39 54Q36 66 49 61L70 53C96 43 103 80 77 84L31 92C14 95 5 84 11 67L25 14Q28 5 35 5Z" />
            <circle cx="73" cy="27" r="13" />
          </svg>
          Luisa Cerin Ogbeiwi
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div
            style={{
              fontSize: 128,
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: "-0.04em",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>{t.hero.line1}</span>
            <span style={{ color: "#b9d6ff" }}>
              {t.hero.line2}
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 22,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#dbe7ff",
          }}
        >
          <span>{t.hero.based}</span>
          <span>{t.hero.availability}</span>
        </div>
      </div>
    ),
    size,
  );

  // The gradient's grain makes a PNG of 1.5 MB, more than chat apps will load.
  const jpeg = await sharp(await card.arrayBuffer())
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": contentType },
  });
}
