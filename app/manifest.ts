import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Salon Sisters NG",
    short_name: "Salon Sisters",
    description:
      "Hair salon and TSS Café sit-out lounge at No 1 Ayigoro, Lekki.",
    start_url: "/",
    display: "standalone",
    background_color: "#fcf8f3",
    theme_color: "#6b2737",
  };
}
