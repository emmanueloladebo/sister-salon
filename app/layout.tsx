import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Salon Sisters NG — 24-Hour Hair Salon & Café in Lekki Phase 1",
  description:
    "Hair salon and café open 24 hours in Lekki Phase 1, Lagos. Healthy hair, installs, wig services, sew-in, braids, ponytail, and café all in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-cream text-espresso selection:bg-espresso selection:text-cream">
        {children}
      </body>
    </html>
  );
}
