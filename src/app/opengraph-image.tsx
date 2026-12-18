import { ImageResponse } from "next/og";
import { logoPaths } from "@/lib/brand";

export const alt =
  "Fourease: jasa pembuatan website, aplikasi, dan sistem internal di Pekanbaru";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "#0b3d2a",
        color: "#ffffff",
      }}
    >
      <svg width="400" height="99" viewBox="12 6 266 66">
        <path d={logoPaths.f} fill="#ffffff" />
        <g transform="translate(5 0)">
          {logoPaths.o.map((d, index) => (
            <path key={d} d={d} fill={index === 0 ? "#3fa672" : "#ffffff"} />
          ))}
        </g>
        <path d={logoPaths.urease} fill="#ffffff" />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.1,
            maxWidth: 960,
          }}
        >
          Website, aplikasi, dan sistem internal untuk usaha Anda
        </div>
        <div style={{ fontSize: 30, color: "#bfcbc3" }}>
          Software house di Pekanbaru untuk UMKM dan usaha menengah
        </div>
      </div>
    </div>,
    size,
  );
}
