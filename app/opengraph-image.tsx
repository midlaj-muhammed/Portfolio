import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const dynamic = "force-static";

export const alt = `${profile.name}, ${profile.role}`;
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
          padding: 64,
          background: "#eeede8",
          color: "#0d0d0b",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 2, textTransform: "uppercase" }}>
          <span>[ {profile.role} ]</span>
          <span>{profile.location}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 150, fontWeight: 900, lineHeight: 0.9, letterSpacing: -6 }}>MUHAMMED</span>
          <span style={{ fontSize: 150, fontWeight: 900, lineHeight: 0.9, letterSpacing: -6, color: "#3b2bff" }}>MIDLAJ</span>
        </div>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 600 }}>{profile.tagline}</div>
      </div>
    ),
    size,
  );
}
