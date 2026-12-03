import { ImageResponse } from "next/og";
import { routing } from "@/i18n/routing";

export const alt = "WIDDEI — Intelligence Beyond Human Reach";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Social preview image generated at build time (no external fonts or images). */
export default async function OpengraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const tagline =
    locale === "tr"
      ? "Endüstriyel yapay zekâ · Robotik · Otonom denetim"
      : "Industrial AI · Robotics · Autonomous inspection";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#080B10",
        backgroundImage:
          "linear-gradient(rgba(188,197,206,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(188,197,206,0.06) 1px, transparent 1px)",
        backgroundSize: "64px 64px",
        color: "#F4F6F8",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            width: 14,
            height: 40,
            borderLeft: "4px solid #00B8E6",
            borderTop: "4px solid #00B8E6",
            borderBottom: "4px solid #BCC5CE",
          }}
        />
        <div style={{ fontSize: 34, letterSpacing: 12 }}>WIDDEI</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 88, lineHeight: 1, letterSpacing: -3, maxWidth: 900 }}>
          Intelligence Beyond Human Reach.
        </div>
        <div style={{ marginTop: 32, fontSize: 28, color: "#00B8E6", letterSpacing: 2 }}>
          {tagline}
        </div>
      </div>
    </div>,
    size,
  );
}
