const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "https://nextad.in";

// TODO: Set NEXT_PUBLIC_CONTACT_PHONE in .env when final phone number is confirmed.
const rawPhone = process.env.NEXT_PUBLIC_CONTACT_PHONE || "";
// TODO: Set NEXT_PUBLIC_WHATSAPP_NUMBER (digits with country code, e.g. 9198XXXXXXXX) in .env.
const rawWhatsapp = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(
  /\D/g,
  "",
);
// TODO: Set NEXT_PUBLIC_CONTACT_EMAIL in .env if different from hello@nextad.in.
const rawEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@nextad.in";

// TODO: Set NEXT_PUBLIC_ADDRESS_* env vars with full street address & postal code if needed.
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

// TODO: Set official social profile URLs in .env (NEXT_PUBLIC_LINKEDIN_URL, NEXT_PUBLIC_INSTAGRAM_URL, NEXT_PUBLIC_FACEBOOK_URL).
const social = {
  linkedin: (process.env.NEXT_PUBLIC_LINKEDIN_URL || "").trim(),
  instagram: (process.env.NEXT_PUBLIC_INSTAGRAM_URL || "").trim(),
  facebook: (process.env.NEXT_PUBLIC_FACEBOOK_URL || "").trim(),
};

const normalizedPhoneDigits = rawPhone.replace(/[^\d+]/g, "");

export const siteConfig = {
  name: "NextAd",
  tagline: "Grow Beyond Limits.",
  siteUrl: rawSiteUrl.replace(/\/+$/, ""),
  email: rawEmail.trim(),
  phoneDisplay: rawPhone.trim(), // Empty if not yet configured; callers fall back gracefully or display TODO note
  phoneHref: normalizedPhoneDigits ? `tel:${normalizedPhoneDigits}` : "",
  whatsappNumber: rawWhatsapp,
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
