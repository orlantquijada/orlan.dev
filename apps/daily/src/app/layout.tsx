import type { Metadata, Viewport } from "next";
import { Fraunces, Geist_Mono } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader, { AccentFrame } from "@/components/SiteHeader";
import { paper } from "@/lib/accents";
import { BASE_URL } from "@/lib/constants";
import { getDailyDateToday } from "@/lib/utils";
import "./globals.css";

const fraunces = Fraunces({
  axes: ["SOFT", "WONK", "opsz"],
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const viewport: Viewport = {
  themeColor: [
    { color: paper.light, media: "(prefers-color-scheme: light)" },
    { color: paper.dark, media: "(prefers-color-scheme: dark)" },
  ],
};

export const metadata: Metadata = {
  description: "366 Meditations on Wisdom, Perseverance, and The Art of Living",
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Daily Stoic",
    template: "%s — Daily Stoic",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${fraunces.variable} ${geistMono.variable} antialiased`}
      >
        {/* Pages without a month (/, 404) take today's month. */}
        <AccentFrame fallback={getDailyDateToday().month}>
          <SiteHeader />
          {children}
          <SiteFooter />
        </AccentFrame>
      </body>
    </html>
  );
}
