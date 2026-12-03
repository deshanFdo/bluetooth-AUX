import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 6,
          backgroundColor: "#0d0d0e",
          border: "1px solid #2c2c31",
        }}
      >
        <div
          style={{
            width: 20,
            height: 10,
            borderRadius: 3,
            backgroundColor: "#141416",
            border: "1px solid #3a3a40",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 3px",
          }}
        >
          <div style={{ width: 4, height: 4, borderRadius: 1, backgroundColor: "#ff4d29" }} />
          <div style={{ width: 6, height: 2, borderRadius: 1, backgroundColor: "#f5f4f0" }} />
        </div>
      </div>
    ),
    { ...size }
  );
}
