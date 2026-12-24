import type { Metadata } from "next";
import { siteConfig } from "./siteConfig";

export const SITE_URL = siteConfig.siteUrl;
export const BRAND_NAME = siteConfig.name;
export const BRAND_TAGLINE = siteConfig.tagline;
export const BRAND_OG_IMAGE = "/opengraph-image.png";
export const BRAND_PNG_LOGO = `${SITE_URL}/images/nextad-logo.png`;
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

export const DEFAULT_SEO_KEYWORDS: string[] = [
  "NextAd",
  "Digital Marketing Agency in Indore",
  "SEO Services in Indore",
  "Google Ads Agency Indore",
  "Meta Ads Agency Indore",
  "Performance Marketing Agency India",
  "Social Media Marketing Indore",
  "Lead Generation Agency",
  "Grow Beyond Limits",
];

export function stripBrandSuffix(title: string): string {
  return title.replace(/\s*[|\-–—]\s*NextAd\s*$/i, "").trim();
}

export function toAbsoluteUrl(urlOrPath?: string): string {
  if (!urlOrPath) return `${SITE_URL}${BRAND_OG_IMAGE}`;
  if (urlOrPath.startsWith("http://") || urlOrPath.startsWith("https://")) {
    return urlOrPath;
  }
  return `${SITE_URL}${urlOrPath.startsWith("/") ? urlOrPath : `/${urlOrPath}`}`;
}

export function parseSeoKeywords(
  raw?: string,
  fallback: string[] = DEFAULT_SEO_KEYWORDS,
): string[] {
  if (!raw || !raw.trim()) return fallback;
  const parts = raw
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  return parts.length > 0 ? Array.from(new Set(parts)) : fallback;
}

export function buildPageMetadata({
  title,
  description,
  path = "/",
  keywords = DEFAULT_SEO_KEYWORDS,
  image = BRAND_OG_IMAGE,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  image?: string;
  absoluteTitle?: boolean;
}): Metadata {
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const fullUrl =
    canonicalPath === "/" ? SITE_URL : `${SITE_URL}${canonicalPath}`;
  const imageUrl = toAbsoluteUrl(image);
  const cleanTitle = absoluteTitle ? title : stripBrandSuffix(title);
  const fullSocialTitle = cleanTitle.includes(BRAND_NAME)
    ? cleanTitle
    : `${cleanTitle} | ${BRAND_NAME}`;

  return {
    title: absoluteTitle ? { absolute: cleanTitle } : cleanTitle,
    description,
    keywords,
    alternates: {
      canonical: fullUrl,
    },
    openGraph: {
      title: fullSocialTitle,
      description,
      url: fullUrl,
      siteName: `${BRAND_NAME} — ${BRAND_TAGLINE}`,
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: fullSocialTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullSocialTitle,
      description,
      images: [imageUrl],
    },
  };
}

export function getOrganizationJsonLd(override?: {
  email?: string;
  phoneDisplay?: string;
  addressDisplay?: string;
  openingHours?: string;
  sameAs?: string[];
}): Record<string, unknown> {
  const email = (override?.email || "").trim();
  const telephone = (override?.phoneDisplay || "").trim();
  const addressDisplay = (override?.addressDisplay || "").trim();
  const openingHours = (override?.openingHours || "").trim();
  const sameAs = (override?.sameAs ?? []).filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": ORGANIZATION_ID,
    name: BRAND_NAME,
    slogan: BRAND_TAGLINE,
    url: SITE_URL,
    logo: BRAND_PNG_LOGO,
    image: `${SITE_URL}${BRAND_OG_IMAGE}`,
    description:
      "NextAd is a growth-focused digital marketing and creative agency in Indore helping businesses attract attention, earn trust, and convert through SEO, Google Ads, Meta Ads, and performance marketing.",
    ...(email ? { email } : {}),
    ...(telephone ? { telephone } : {}),
    ...(addressDisplay
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: addressDisplay,
          },
        }
      : {}),
    areaServed: ["Indore", "Madhya Pradesh", "India"],
    ...(openingHours ? { openingHours } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function getBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path === "/" ? SITE_URL : `${SITE_URL}${item.path}`,
    })),
  };
}

export function getServiceJsonLd({
  name,
  description,
  path,
}: {
  name: string;
  description: string;
  path: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: `${SITE_URL}${path}`,
    provider: {
      "@id": ORGANIZATION_ID,
    },
    areaServed: {
      "@type": "City",
      name: "Indore",
    },
  };
}
