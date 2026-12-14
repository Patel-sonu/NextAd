import type { Metadata } from "next";
import ContactSection from "@/components/sections/ContactSection";
import { buildPageMetadata, DEFAULT_SEO_KEYWORDS } from "@/src/lib/seo";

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
  return <ContactSection isPage />;
}
