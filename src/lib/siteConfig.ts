const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "https://nextad.in";

// TODO: Replace dummy phone, WhatsApp, email, address & social values below with your official details.
const rawPhone = process.env.NEXT_PUBLIC_CONTACT_PHONE || "+91 98765 43210";
const rawWhatsapp = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210"
).replace(/\D/g, "");
const rawEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@nextad.in";

const addressLocality =
  process.env.NEXT_PUBLIC_ADDRESS_LOCALITY || "Indore";
const addressRegion =
  process.env.NEXT_PUBLIC_ADDRESS_REGION || "Madhya Pradesh";
const addressCountry = process.env.NEXT_PUBLIC_ADDRESS_COUNTRY || "IN";
const addressDisplay =
  process.env.NEXT_PUBLIC_ADDRESS_DISPLAY ||
  `${addressLocality}, ${addressRegion}, India`;
const addressStreet = process.env.NEXT_PUBLIC_ADDRESS_STREET || "";
const addressPostalCode = process.env.NEXT_PUBLIC_ADDRESS_POSTAL_CODE || "";
const mapsUrl =
  process.env.NEXT_PUBLIC_MAPS_URL ||
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressDisplay)}`;

// TODO: Add your real LinkedIn / Instagram / Facebook URLs and openingHours when ready (empty values stay hidden).
const social = {
  linkedin: (process.env.NEXT_PUBLIC_LINKEDIN_URL || "").trim(),
  instagram: (process.env.NEXT_PUBLIC_INSTAGRAM_URL || "").trim(),
  facebook: (process.env.NEXT_PUBLIC_FACEBOOK_URL || "").trim(),
};
// TODO: Set NEXT_PUBLIC_OPENING_HOURS (e.g. "Mo-Sa 10:00-19:00") when confirmed.
const openingHours = (process.env.NEXT_PUBLIC_OPENING_HOURS || "").trim();

const normalizedPhoneDigits = rawPhone.replace(/[^\d+]/g, "");

export const siteConfig = {
  name: "NextAd",
  tagline: "Grow Beyond Limits.",
  siteUrl: rawSiteUrl.replace(/\/+$/, ""),
  email: rawEmail.trim(),
  phoneDisplay: rawPhone.trim(),
  phoneHref: normalizedPhoneDigits ? `tel:${normalizedPhoneDigits}` : "",
  whatsappNumber: rawWhatsapp,
  openingHours,
  whatsappUrl(prefillText?: string): string {
    const base = rawWhatsapp
      ? `https://wa.me/${rawWhatsapp}`
      : "https://wa.me/";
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
