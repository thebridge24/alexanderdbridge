import { ImageResponse } from "next/og";
import { NEW_YEAR } from "@/lib/newYear/countdown";

export const alt = `Countdown to ${NEW_YEAR} | Bridge Daily`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when the New Year page is shared on WhatsApp, TikTok and similar apps. */
export default function Image() {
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
          background: "linear-gradient(to bottom, #05030f, #140a24 55%, #3a0a18)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 44, color: "#fde68a", fontStyle: "italic" }}>Crossing over to</div>
        <div style={{ display: "flex", fontSize: 230, fontWeight: 900, lineHeight: 1, color: "#fde68a" }}>{NEW_YEAR}</div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 30, color: "#d4d4d4" }}>Count down live with Bridge Daily</div>
      </div>
    ),
    size,
  );
}
