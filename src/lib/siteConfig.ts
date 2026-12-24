const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "https://nextad.in";

const rawPhone = (process.env.NEXT_PUBLIC_CONTACT_PHONE || "").trim();
const rawWhatsapp = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(
  /\D/g,
  "",
);
const rawEmail = (process.env.NEXT_PUBLIC_CONTACT_EMAIL || "").trim();

const addressLocality = (
  process.env.NEXT_PUBLIC_ADDRESS_LOCALITY || ""
).trim();
const addressRegion = (process.env.NEXT_PUBLIC_ADDRESS_REGION || "").trim();
const addressCountry = (process.env.NEXT_PUBLIC_ADDRESS_COUNTRY || "").trim();
const addressDisplay = (process.env.NEXT_PUBLIC_ADDRESS_DISPLAY || "").trim();
const addressStreet = (process.env.NEXT_PUBLIC_ADDRESS_STREET || "").trim();
const addressPostalCode = (
  process.env.NEXT_PUBLIC_ADDRESS_POSTAL_CODE || ""
).trim();
const mapsUrl = (process.env.NEXT_PUBLIC_MAPS_URL || "").trim();

const social = {
  linkedin: (process.env.NEXT_PUBLIC_LINKEDIN_URL || "").trim(),
  instagram: (process.env.NEXT_PUBLIC_INSTAGRAM_URL || "").trim(),
  facebook: (process.env.NEXT_PUBLIC_FACEBOOK_URL || "").trim(),
};
const openingHours = (process.env.NEXT_PUBLIC_OPENING_HOURS || "").trim();

const normalizedPhoneDigits = rawPhone.replace(/[^\d+]/g, "");

export const siteConfig = {
  name: "NextAd",
  tagline: "Grow Beyond Limits.",
  siteUrl: rawSiteUrl.replace(/\/+$/, ""),
  email: rawEmail,
  phoneDisplay: rawPhone,
  phoneHref: normalizedPhoneDigits ? `tel:${normalizedPhoneDigits}` : "",
  whatsappNumber: rawWhatsapp,
  openingHours,
  whatsappUrl(prefillText?: string): string {
    if (!rawWhatsapp) return "";
    const base = `https://wa.me/${rawWhatsapp}`;
    return prefillText
      ? `${base}?text=${encodeURIComponent(prefillText)}`
      : base;
  },
  address: {
    display: addressDisplay,
    street: addressStreet,
    locality: addressLocality,
    region: addressRegion,
    postalCode: addressPostalCode,
    country: addressCountry,
    mapsUrl,
  },
  social,
  sameAs: [social.linkedin, social.instagram, social.facebook].filter(Boolean),
} as const;
