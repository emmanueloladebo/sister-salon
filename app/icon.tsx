import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};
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
          background: "#6b2737",
          color: "#fcf8f3",
          borderRadius: 8,
          fontSize: 16,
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
