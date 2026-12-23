import type { Metadata } from "next";
import Link from "next/link";
import config from "@payload-config";
import { ChevronRight, ExternalLink, MapPin } from "lucide-react";
import { getPayload } from "payload";
import ContactSection from "@/components/sections/ContactSection";
import JsonLd from "@/components/ui/JsonLd";
import {
  getPublicContactDetails,
  type PublicContactDetails,
} from "@/src/lib/inquiries";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from "@/src/lib/seo";
import {
  sanitizeGoogleMapsEmbedUrl,
  sanitizeHttpUrl,
} from "@/src/lib/security";

const DEFAULT_PLACE_NAME = "NextAd - Digital Marketing Agency Indore";
const DEFAULT_ADDRESS =
  "A108, Singapore Nest, Kalod Hala, Indore, Madhya Pradesh 452010";
const DEFAULT_COORDS = { lat: 22.7923645, lng: 75.9014696 };
const DEFAULT_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${DEFAULT_PLACE_NAME}, ${DEFAULT_ADDRESS}`,
)}`;

export const metadata: Metadata = buildPageMetadata({
  title: "Contact NextAd — Book a Free Strategy Call",
  description:
    "Contact NextAd in Indore to discuss your business goals and request a free strategy call for SEO, Google Ads, Meta Ads, social media, and lead generation.",
  path: "/contact-us",
  keywords: [
    ...DEFAULT_SEO_KEYWORDS,
    "contact NextAd",
    "digital marketing agency Indore contact",
  ],
});

function buildGoogleMapsEmbedUrl(address: string, mapLink?: string | null): string {
  const safeRawLink = sanitizeHttpUrl(mapLink);

  if (
    safeRawLink &&
    (safeRawLink.includes("/maps/embed") || safeRawLink.includes("output=embed"))
  ) {
    const safeEmbed = sanitizeGoogleMapsEmbedUrl(safeRawLink);
    if (safeEmbed) return safeEmbed;
  }

  const coordsMatch = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(safeRawLink);
  if (coordsMatch) {
    const [, lat, lng] = coordsMatch;
    const query = address.trim() || `${lat},${lng}`;
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&ll=${lat},${lng}&z=16&hl=en&output=embed`;
  }

  const normalized = address.trim().toLowerCase();
  if (
    !normalized ||
    normalized.includes("singapore nest") ||
    normalized.includes("kalod hala")
  ) {
    const query = `${DEFAULT_PLACE_NAME}, ${address.trim() || DEFAULT_ADDRESS}`;
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&ll=${DEFAULT_COORDS.lat},${DEFAULT_COORDS.lng}&z=16&hl=en&output=embed`;
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(address.trim())}&z=15&hl=en&output=embed`;
}

async function getContactInfoDetails(): Promise<{
  contact: PublicContactDetails;
  embedUrl: string;
}> {
  const fallback = await getPublicContactDetails();

  try {
    const payload = await getPayload({ config });
    const contact = (await payload.findGlobal({
      slug: "contact-info",
    })) as {
      email?: string | null;
      phone?: string | null;
      whatsapp?: string | null;
      address?: string | null;
      mapLink?: string | null;
    } | null;

    const email = contact?.email?.trim() || fallback.email || "hello@nextad.in";
    const phoneDisplay = contact?.phone?.trim() || fallback.phoneDisplay;
    const phoneDigits = phoneDisplay.replace(/[^\d+]/g, "");
    const phoneHref = phoneDigits ? `tel:${phoneDigits}` : "";
    const whatsappNumber = (
      contact?.whatsapp?.trim() || fallback.whatsappNumber
    ).replace(/\D/g, "");
    const hasConfiguredAddress = Boolean(contact?.address?.trim());
    const addressDisplay =
      contact?.address?.trim() || DEFAULT_ADDRESS || fallback.addressDisplay;
    const rawMapLink = sanitizeHttpUrl(contact?.mapLink);
    const mapsUrl =
      rawMapLink ||
      (!hasConfiguredAddress
        ? DEFAULT_MAPS_URL
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressDisplay)}`);

    return {
      contact: {
        ...fallback,
        email,
        phoneDisplay,
        phoneHref,
        whatsappNumber,
        addressDisplay,
        mapsUrl,
      },
      embedUrl: buildGoogleMapsEmbedUrl(addressDisplay, rawMapLink),
    };
  } catch {
    const addressDisplay = DEFAULT_ADDRESS || fallback.addressDisplay;
    return {
      contact: {
        ...fallback,
        addressDisplay,
        mapsUrl: DEFAULT_MAPS_URL,
      },
      embedUrl: buildGoogleMapsEmbedUrl(addressDisplay, null),
    };
  }
}

export default async function ContactPage() {
  const { contact, embedUrl } = await getContactInfoDetails();
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact-us" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />

      {/* Top Map + CONTACT US Hero Band (color-matched to ContactSection #072027) */}
      <section
        aria-labelledby="contact-page-heading"
        className="relative overflow-hidden bg-[#072027] pb-14 pt-28 text-white sm:pb-16 sm:pt-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4, 15, 22, 0.55) 0%, rgba(7, 32, 39, 0) 32%), radial-gradient(ellipse 75% 65% at 18% 45%, rgba(20, 184, 166, 0.16), transparent 65%), radial-gradient(ellipse 65% 55% at 86% 38%, rgba(255, 155, 0, 0.11), transparent 62%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)",
            backgroundSize: "30px 30px",
            maskImage:
              "radial-gradient(ellipse 85% 80% at 50% 55%, #000 18%, transparent 80%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 85% 80% at 50% 55%, #000 18%, transparent 80%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-7 flex flex-wrap items-center gap-2 text-xs text-white/60 sm:text-sm"
          >
            <Link href="/" className="transition-colors hover:text-[#2DD4BF]">
              Home
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page" className="font-medium text-white/90">
              Contact
            </span>
          </nav>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
            {/* Left: Interactive Google Map */}
            <div className="relative lg:col-span-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-[22px] opacity-55 blur-2xl"
                style={{
                  background:
                    "radial-gradient(ellipse at center, rgba(45, 212, 191, 0.22), transparent 72%)",
                }}
              />
              <div className="relative overflow-hidden rounded-2xl border border-[#2DD4BF]/25 bg-[#072027] shadow-2xl shadow-black/45">
                <iframe
                  title="NextAd - Digital Marketing Agency Indore location map"
                  src={embedUrl}
                  width="100%"
                  height="360"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="block h-[300px] w-full border-0 sm:h-[340px] lg:h-[360px]"
                />
              </div>
            </div>

            {/* Right: CONTACT US Heading & Intro */}
            <div className="lg:col-span-6">
              <h1
                id="contact-page-heading"
                className="font-[family-name:var(--font-inter)] text-4xl font-black uppercase tracking-tight text-white sm:text-5xl lg:text-6xl"
              >
                CONTACT{" "}
                <span className="bg-gradient-to-r from-[#F3292C] via-[#FF6036] to-[#FF9B00] bg-clip-text text-transparent">
                  US
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                At NextAd, we help businesses grow with a{" "}
                <span className="font-semibold text-[#FF9B00]">
                  Digital Marketing Agency in Indore
                </span>{" "}
                focused on practical strategy, relevant creative, and measurable
                results. Whether you&apos;re starting your online growth journey or
                scaling campaigns across SEO, Google Ads, and Meta Ads, our team
                supports you with clear direction and real accountability.
              </p>

              {contact.addressDisplay && (
                <a
                  href={contact.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex max-w-xl items-start gap-2.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-white/85 backdrop-blur-sm transition-colors hover:border-[#2DD4BF]/70 hover:bg-white/[0.1] hover:text-white"
                >
                  <MapPin
                    size={17}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[#2DD4BF]"
                  />
                  <span>{contact.addressDisplay}</span>
                  <ExternalLink
                    size={14}
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-white/50"
                  />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <ContactSection isPage hasHeroHeader initialContact={contact} />
    </>
  );
}
