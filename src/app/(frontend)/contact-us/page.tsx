import type { Metadata } from "next";
import ContactSection from "@/components/sections/ContactSection";
import JsonLd from "@/components/ui/JsonLd";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from "@/src/lib/seo";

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

export default function ContactPage() {
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact-us" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <ContactSection isPage />
    </>
  );
}
