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
import { getPublicContactDetails } from "@/src/lib/inquiries";
import { getSiteBranding } from "@/src/lib/siteBranding";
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
  weight: ["400", "600", "700", "800", "900"],
  display: "swap",
  preload: true,
});

const raleway = Raleway({
  subsets: ["latin"],
  variable: "--font-raleway",
  weight: ["400", "600", "700"],
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const branding = await getSiteBranding();
  const faviconUrl = branding.faviconUrl;
  const faviconType = branding.faviconMimeType || "image/png";

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: branding.tabTitle,
      template: `%s | ${branding.siteName}`,
    },
    description:
      "NextAd is a performance-minded digital marketing agency in Indore offering SEO services, Google Ads, Meta Ads, creative content, and lead generation to help ambitious businesses grow beyond limits.",
    keywords: DEFAULT_SEO_KEYWORDS,
    icons: {
      icon: [{ url: faviconUrl, type: faviconType }],
      shortcut: [{ url: faviconUrl, type: faviconType }],
      apple: [{ url: faviconUrl, type: faviconType }],
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: SITE_URL,
      siteName: `${branding.siteName} — Grow Beyond Limits.`,
      title: `${branding.siteName} | Digital Marketing Agency in Indore`,
      description:
        "Strategy, creativity, and performance marketing in Indore: SEO, Google Ads, Meta Ads, and conversion-focused lead generation.",
      images: [
        {
          url: BRAND_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: `${branding.siteName} — Grow Beyond Limits`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${branding.siteName} | Digital Marketing Agency in Indore`,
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
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const contact = await getPublicContactDetails();
  const sameAs = [
    contact.social.linkedin,
    contact.social.instagram,
    contact.social.facebook,
    ...contact.social.extraLinks.map((item) => item.url),
  ].filter(Boolean);
  const orgJsonLd = getOrganizationJsonLd({
    email: contact.email,
    phoneDisplay: contact.phoneDisplay,
    addressDisplay: contact.addressDisplay,
    openingHours: contact.openingHours,
    sameAs,
  });

  return (
    <html lang="en-IN">
      <body className={`${inter.variable} ${playfair.variable} ${raleway.variable} font-sans antialiased`}>
        <JsonLd data={orgJsonLd} />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
