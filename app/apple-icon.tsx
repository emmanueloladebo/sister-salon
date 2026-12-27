import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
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
          background: "#6b2737",
          color: "#fcf8f3",
          borderRadius: 36,
          fontSize: 82,
          fontWeight: 700,
          letterSpacing: "-0.04em",
          fontFamily: "Georgia, serif",
        }}
      >
        SS
      </div>
    ),
    { ...size }
  );
}
