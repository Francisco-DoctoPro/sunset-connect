import { ImageResponse } from "next/og";
import { pitchNight, pitchNightDateLabel } from "@/data/pitchNight";

export const alt = "Sunset Connect Pitch Night 2027";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const bars = [
  { color: "#21C87A", width: 520, offset: 0 },
  { color: "#FFD23F", width: 600, offset: 60 },
  { color: "#FF5A61", width: 480, offset: 0 },
  { color: "#FF8A3D", width: 560, offset: 90 },
];

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#071B4B",
          color: "#FFFDF7",
          padding: 72,
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ position: "absolute", right: 0, top: 150, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 22 }}>
          {bars.map((bar) => (
            <div
              key={bar.color}
              style={{ width: bar.width, height: 26, background: bar.color, borderRadius: "13px 0 0 13px", marginRight: -bar.offset }}
            />
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, opacity: 0.8 }}>SUNSET CONNECT PRESENTS</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 128, fontWeight: 800, lineHeight: 0.95, letterSpacing: -4 }}>PITCH</div>
          <div style={{ display: "flex", fontSize: 128, fontWeight: 800, lineHeight: 0.95, letterSpacing: -4 }}>
            NIGHT&nbsp;<span style={{ color: "#FFD23F" }}>2027</span>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 30, opacity: 0.9 }}>
          {pitchNightDateLabel} · {pitchNight.city} · {pitchNight.locationLabel}
        </div>
      </div>
    ),
    size,
  );
}
