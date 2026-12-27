import { ImageResponse } from "next/og";

export const alt = "The Salon Sisters NG — 24-Hour Hair Salon & TSS Café in Lekki";
export const size = {
  width: 1200,
  height: 630,
};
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
          background: "#fcf8f3",
          color: "#33151d",
          padding: "72px 84px",
          border: "16px solid #6b2737",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#6b2737",
            }}
          >
            The Salon Sisters NG
          </span>
          <span
            style={{
              fontSize: 18,
              fontWeight: 600,
              color: "#6b2737",
              background: "#f5eaed",
              padding: "10px 22px",
              borderRadius: 999,
            }}
          >
            Open 24 Hours
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 70,
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: "-0.02em",
              color: "#33151d",
            }}
          >
            Hair Salon &amp; TSS Café
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#6e4a53",
              lineHeight: 1.4,
            }}
          >
            Healthy hair, installs, wigs, braids, ponytails &amp; sit-out lounge
            in Lekki.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #e5d2d6",
            paddingTop: 28,
            fontSize: 22,
            color: "#6e4a53",
          }}
        >
          <span>No 1, Ayinde Goroso, Lekki</span>
          <span style={{ color: "#6b2737", fontWeight: 700 }}>
            @thesalonsisters.ng
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
