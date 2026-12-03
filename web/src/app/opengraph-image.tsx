import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "WaveDock — Tactile top-edge dock for Windows & Linux audio";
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
          justifyContent: "space-between",
          backgroundColor: "#f3f2ee",
          color: "#141416",
          fontFamily: "system-ui, sans-serif",
          padding: "64px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 2,
                backgroundColor: "#ff4d29",
              }}
            />
            <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: "0.1em" }}>WAVEDOCK</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: 360,
              height: 46,
              borderRadius: 10,
              backgroundColor: "#0d0d0e",
              border: "1px solid #2c2c31",
              padding: "0 18px",
              color: "#f5f4f0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: "#ff4d29" }} />
              <span style={{ fontSize: 16, fontWeight: 600 }}>AUX · BT · SPK</span>
            </div>
            <span style={{ fontSize: 14, color: "#8e8d89" }}>~0% CPU</span>
          </div>
        </div>

        <div
          style={{
            fontSize: 52,
            fontWeight: 600,
            letterSpacing: "-0.03em",
            lineHeight: 1.08,
            maxWidth: 980,
          }}
        >
          Switch between 3.5mm AUX &amp; Bluetooth without unplugging.
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #c8c4ba",
            paddingTop: 24,
            fontSize: 20,
            color: "#595650",
          }}
        >
          <span>Per-app split · Dual-output delay · Synced lyrics · Free MIT</span>
          <span>WIN 10/11 &amp; UBUNTU/DEBIAN</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
