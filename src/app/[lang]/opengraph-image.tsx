import { ImageResponse } from "next/og";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

/**
 * OG card generated at build time, one per locale. Route-nested at
 * `app/[lang]/opengraph-image.tsx` so Next.js's file-based metadata pipeline
 * auto-attaches the right one for whichever locale the URL is in.
 *
 * Midnight blue into the site's gradient, so a shared link previews like the
 * home page rather than a generic brand card.
 */

export const alt = "Luisa Cerin Ogbeiwi — Software & AI Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export const dynamicParams = false;

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const t = isLocale(lang)
    ? await getDictionary(lang)
    : await getDictionary("it");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "linear-gradient(115deg, #05070d 30%, #0d47b5 75%, #8ec1ff 118%)",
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
            color: "#9fb0ce",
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
            <span style={{ color: "#8ec1ff" }}>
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
            color: "#9fb0ce",
          }}
        >
          <span>{t.hero.based}</span>
          <span>{t.hero.availability}</span>
        </div>
      </div>
    ),
    size,
  );
}

// generateImageMetadata isn't used, but `generateStaticParams` from the
// parent layout already tells Next what to pre-render for [lang].
