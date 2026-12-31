import { ImageResponse } from "next/og";
import { NEW_YEAR } from "@/lib/newYear/countdown";

export const runtime = "edge";

export const alt = `Crossing over to ${NEW_YEAR} | Bridge Daily`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Same loader as the other share images: local assets become base64 for Satori
async function getLogo(): Promise<string | null> {
  const baseUrl =
    process.env.NEXT_PUBLIC_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://alexanderdbridge.com";
  try {
    const res = await fetch(`${baseUrl}/alexander_logo.png`);
    if (!res.ok) return null;
    const base64 = Buffer.from(await res.arrayBuffer()).toString("base64");
    return `data:image/png;base64,${base64}`;
  } catch (err) {
    console.error("Failed to load image for OG:", err);
    return null;
  }
}

// Fixed spark positions, so the picture is the same on every share
const SPARKS = [
  [120, 110, "#ff0000"], [260, 70, "#fde68a"], [980, 90, "#ff0000"], [1090, 210, "#fde68a"],
  [150, 480, "#fde68a"], [1060, 470, "#ff0000"], [330, 540, "#ff0000"], [880, 560, "#fde68a"],
] as const;

/** The picture shown when /new-year is shared. Same look as the other share images, with a gold year. */
export default async function Image() {
  const logoSrc = await getLogo();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#000000",
          color: "#ffffff",
          fontFamily: "sans-serif",
          padding: "0 80px",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: "-120px",
            left: "350px",
            width: "500px",
            height: "500px",
            borderRadius: "250px",
            background: "rgba(220, 38, 38, 0.14)",
          }}
        />

        {SPARKS.map(([x, y, color]) => (
          <div
            key={`${x}-${y}`}
            style={{
              display: "flex",
              position: "absolute",
              left: x,
              top: y,
              width: "10px",
              height: "10px",
              borderRadius: "5px",
              background: color,
              opacity: 0.8,
            }}
          />
        ))}

        {logoSrc && (
          <img
            src={logoSrc}
            alt="Logo"
            style={{ width: "80px", height: "80px", borderRadius: "40px", marginBottom: "20px", objectFit: "cover" }}
          />
        )}

        <div style={{ display: "flex", fontSize: "30px", fontWeight: 700, color: "#ff0000", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "12px" }}>
          Crossing over to
        </div>

        <div style={{ display: "flex", fontSize: "230px", fontWeight: 900, lineHeight: 1, letterSpacing: "-0.03em", color: "#fde68a", marginBottom: "30px" }}>
          {NEW_YEAR}
        </div>

        <div style={{ display: "flex", background: "#ff0000", color: "#ffffff", fontSize: "24px", fontWeight: 700, padding: "20px 50px", borderRadius: "100px", boxShadow: "0 15px 35px -5px rgba(255, 0, 0, 0.2)" }}>
          Count down live with us
        </div>

        <div
          style={{
            display: "flex",
            position: "absolute",
            bottom: "40px",
            fontSize: "18px",
            fontWeight: 700,
            color: "#404040",
            letterSpacing: "0.35em",
            textTransform: "uppercase",
            width: "100%",
            justifyContent: "center",
          }}
        >
          POWERED BY BRIDGE TRIBE NETWORK
        </div>
      </div>
    ),
    size,
  );
}
