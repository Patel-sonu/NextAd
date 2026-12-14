import type { Metadata } from "next";
import ServiceDetailPage from "@/components/sections/ServiceDetailPage";
import JsonLd from "@/components/ui/JsonLd";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
  getServiceJsonLd,
} from "@/src/lib/seo";

const title = "Google Ads Agency in Indore";
const description =
  "NextAd manages Google Ads campaigns in Indore with keyword research, campaign architecture, conversion tracking, and transparent optimization.";
const path = "/services/google-ads-agency-indore";

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path,
  keywords: [
    "Google Ads Agency in Indore",
    "PPC Management Indore",
    "Search Ads India",
    ...DEFAULT_SEO_KEYWORDS,
  ],
});

export default function GoogleAdsPage() {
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
      <ServiceDetailPage serviceId="google-ads" />
    </>
  );
}
