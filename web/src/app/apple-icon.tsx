import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 36,
          backgroundColor: "#0d0d0e",
          border: "4px solid #2c2c31",
        }}
      >
        <div
          style={{
            width: 120,
            height: 52,
            borderRadius: 16,
            backgroundColor: "#141416",
            border: "2px solid #3a3a40",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 18px",
          }}
        >
          <div style={{ width: 20, height: 20, borderRadius: 4, backgroundColor: "#ff4d29" }} />
          <div style={{ width: 32, height: 8, borderRadius: 2, backgroundColor: "#f5f4f0" }} />
        </div>
      </div>
    ),
    { ...size }
  );
}
