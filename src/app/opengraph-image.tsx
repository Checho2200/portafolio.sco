import { ImageResponse } from "next/og";

export const alt = "Sergio Ciudad Ora · Bachiller en Ingeniería de Sistemas por la Universidad César Vallejo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 90,
        background: "linear-gradient(130deg, #090a0b, #2a2b2e)",
        color: "#f4f6ff",
        borderTop: "10px solid #ddd5c3",
      }}
    >
      <div style={{ display: "flex", height: 6, width: 82, background: "linear-gradient(90deg, #6d8acb 68%, #d65b66 68%)" }} />
      <span style={{ fontSize: 103, letterSpacing: -5, marginTop: 24 }}>Sergio Ciudad Ora</span>
      <span style={{ fontSize: 42, color: "#f4f4f5", marginTop: 18 }}>
        Bachiller en Ingeniería de Sistemas
      </span>
      <span style={{ fontSize: 25, color: "#d2d2d4", marginTop: 8 }}>
        por la Universidad César Vallejo
      </span>
    </div>,
    size
  );
}
