import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content/portfolio";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${profile.name}, ${profile.title}. ${profile.tagline}`;

export default async function Image() {
  const src = `data:image/jpeg;base64,${(await readFile(path.join(process.cwd(), "public/portrait.jpg"))).toString("base64")}`;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#08090c", color: "#f1f3f7" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 760, padding: 64 }}>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 34 }}><span>{profile.name}</span><span style={{ color: "#a5adbc" }}>{profile.title}</span></div>
        <div style={{ display: "flex", fontSize: 82, lineHeight: 1.02, letterSpacing: -3 }}>{profile.tagline}</div>
        <div style={{ display: "flex", fontSize: 28, color: "#8bb5ff" }}>8 years in AppSec, VAPT and DevSecOps</div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" width={440} height={630} style={{ objectFit: "cover" }} />
    </div>, size);
}
