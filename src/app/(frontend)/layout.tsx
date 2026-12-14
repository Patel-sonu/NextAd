import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Raleway } from "next/font/google";
import SiteChrome from "@/components/layout/SiteChrome";
import JsonLd from "@/components/ui/JsonLd";
import {
  BRAND_OG_IMAGE,
  DEFAULT_SEO_KEYWORDS,
  getOrganizationJsonLd,
  SITE_URL,
} from "@/src/lib/seo";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: true,
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
  preload: true,
});

const raleway = Raleway({
  subsets: ["latin"],
  variable: "--font-raleway",
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
  preload: true,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Digital Marketing Agency in Indore | NextAd — Grow Beyond Limits",
    template: "%s | NextAd",
  },
  description:
    "NextAd is a performance-minded digital marketing agency in Indore offering SEO services, Google Ads, Meta Ads, creative content, and lead generation to help ambitious businesses grow beyond limits.",
  keywords: DEFAULT_SEO_KEYWORDS,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "NextAd — Grow Beyond Limits.",
    title: "Digital Marketing Agency in Indore | NextAd",
    description:
      "Strategy, creativity, and performance marketing in Indore: SEO, Google Ads, Meta Ads, and conversion-focused lead generation.",
    images: [
      {
        url: BRAND_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "NextAd — Grow Beyond Limits",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Marketing Agency in Indore | NextAd",
    description:
      "Grow Beyond Limits with NextAd — SEO, Google Ads, Meta Ads, and Lead Generation in Indore.",
    images: [BRAND_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const orgJsonLd = getOrganizationJsonLd();

  return (
    <html lang="en-IN">
      <body className={`${inter.variable} ${playfair.variable} ${raleway.variable} font-sans antialiased`}>
        <JsonLd data={orgJsonLd} />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
