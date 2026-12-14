import type { Metadata } from "next";
import ServiceDetailPage from "@/components/sections/ServiceDetailPage";
import JsonLd from "@/components/ui/JsonLd";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
  getServiceJsonLd,
} from "@/src/lib/seo";

const title = "Social Media Marketing Agency in Indore";
const description =
  "NextAd provides social media marketing in Indore including strategy, content calendars, Reels, creatives, community management, and performance reporting.";
const path = "/services/social-media-marketing-indore";

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path,
  keywords: [
    "Social Media Marketing Indore",
    "Creative Reels Content Agency",
    ...DEFAULT_SEO_KEYWORDS,
  ],
});

export default function SocialMediaPage() {
  return (
    <>
      <JsonLd
        data={[
          getServiceJsonLd({ name: title, description, path }),
          getBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: title, path },
          ]),
        ]}
      />
      <ServiceDetailPage serviceId="creative-content" />
    </>
  );
}
