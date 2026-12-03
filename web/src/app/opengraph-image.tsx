import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "WaveDock — Top-edge Dynamic Island for Windows & Linux audio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          backgroundColor: "#050507",
          color: "#f4f4f6",
          fontFamily: "system-ui, sans-serif",
          padding: "64px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: 480,
            height: 68,
            borderRadius: 34,
            backgroundColor: "#0d1017",
            border: "1px solid rgba(255,255,255,0.18)",
            padding: "0 26px",
            marginBottom: 48,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                backgroundColor: "#34d399",
              }}
            />
            <span style={{ fontSize: 22, fontWeight: 600 }}>WaveDock</span>
          </div>
          <span style={{ fontSize: 16, color: "#9ca3af" }}>AUX · BT · Spotify · YT Music</span>
        </div>

        <div
          style={{
            fontSize: 52,
            fontWeight: 700,
            letterSpacing: "-0.03em",
            textAlign: "center",
            lineHeight: 1.1,
            maxWidth: 980,
          }}
        >
          Stop unplugging your 3.5mm AUX cable just to use Bluetooth.
        </div>

        <div
          style={{
            marginTop: 24,
            fontSize: 22,
            color: "#9ca3af",
            textAlign: "center",
          }}
        >
          Switch AUX &amp; BT · Split Music vs Discord · Synced Lyrics · Free Windows &amp; Linux
        </div>
      </div>
    ),
    { ...size }
  );
}
