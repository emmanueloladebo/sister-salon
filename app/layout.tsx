import type { Metadata, Viewport } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomBar from "@/components/MobileBottomBar";
import { SITE } from "@/lib/site";
import "./globals.css";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://sister-salon.vercel.app";

export const viewport: Viewport = {
  themeColor: "#6b2737",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "The Salon Sisters NG — 24-Hour Hair Salon & TSS Café in Lekki",
    template: "%s | The Salon Sisters NG",
  },
  description:
    "Hair salon open 24 hours and TSS Café sit-out lounge at No 1, Ayinde Goroso, Lekki, Lagos. Healthy hair, installs, wig services, sew-in, braids, and ponytails.",
  keywords: [
    "hair salon Lekki",
    "24 hour hair salon Lagos",
    "The Salon Sisters NG",
    "TSS Cafe",
    "braids Lekki",
    "wig install Lekki",
    "sew-in Lagos",
    "hair salon and cafe Lagos",
    "Ayinde Goroso Lekki",
  ],
  authors: [{ name: "The Salon Sisters NG" }],
  creator: "Emmanuel Oladebo",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: BASE_URL,
    siteName: "The Salon Sisters NG",
    title: "The Salon Sisters NG — 24-Hour Hair Salon & TSS Café in Lekki",
    description:
      "Healthy hair, installs, wig services, sew-in, braids, ponytails, and TSS Café at No 1, Ayinde Goroso, Lekki.",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Salon Sisters NG — 24-Hour Hair Salon & TSS Café in Lekki",
    description:
      "Hair salon open 24 hours and TSS Café sit-out lounge at No 1, Ayinde Goroso, Lekki.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HairSalon",
  name: SITE.name,
  url: BASE_URL,
  telephone: "+2349164341090",
  address: {
    "@type": "PostalAddress",
    streetAddress: "No 1, Ayinde Goroso, Lekki",
    addressLocality: "Lekki",
    addressRegion: "Lagos",
    addressCountry: "NG",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "00:00",
      closes: "23:59",
    },
  ],
  sameAs: [SITE.instagramUrl, SITE.bookingUrl],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen overflow-x-clip bg-cream pb-20 text-ink selection:bg-brand selection:text-white md:pb-0">
        <Header />
        <main>{children}</main>
        <Footer />
        <MobileBottomBar />
      </body>
    </html>
  );
}
