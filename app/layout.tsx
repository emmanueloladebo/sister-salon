import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomBar from "@/components/MobileBottomBar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "The Salon Sisters NG — 24-Hour Hair Salon & TSS Café in Lekki",
    template: "%s | The Salon Sisters NG",
  },
  description:
    "Hair salon open 24 hours and TSS Café sit-out lounge at No 1, Ayinde Goroso, Lekki. Healthy hair, installs, wig services, sew-in, braids, and ponytails.",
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
