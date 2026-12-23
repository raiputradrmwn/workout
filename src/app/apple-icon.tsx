import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const bar = (left: number, top: number, width: number, height: number) => (
    <div style={{ position: "absolute", left, top, width, height, borderRadius: 5, background: "#f2564b" }} />
  );
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#141414" }}>
        <div style={{ display: "flex", position: "relative", width: 180, height: 180, transform: "rotate(-32deg)" }}>
          {bar(23, 84, 134, 12)}
          {bar(39, 56, 17, 68)}
          {bar(60, 68, 11, 44)}
          {bar(124, 56, 17, 68)}
          {bar(109, 68, 11, 44)}
        </div>
      </div>
    ),
    size,
  );
}
