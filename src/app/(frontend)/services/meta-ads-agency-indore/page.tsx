import type { Metadata } from "next";
import ServiceDetailPage from "@/components/sections/ServiceDetailPage";
import JsonLd from "@/components/ui/JsonLd";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
  getServiceJsonLd,
} from "@/src/lib/seo";

const title = "Meta Ads Agency in Indore";
const description =
  "NextAd provides Meta Ads management in Indore with audience targeting, creative strategy, retargeting, conversion tracking, and performance reporting.";
const path = "/services/meta-ads-agency-indore";

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path,
  keywords: [
    "Meta Ads Agency in Indore",
    "Instagram Ads Indore",
    "Facebook Ads Agency",
    ...DEFAULT_SEO_KEYWORDS,
  ],
});

export default function MetaAdsPage() {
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
      <ServiceDetailPage serviceId="meta-ads" />
    </>
  );
}
