import type { Metadata } from "next";
import ServiceDetailPage from "@/components/sections/ServiceDetailPage";
import JsonLd from "@/components/ui/JsonLd";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
  getServiceJsonLd,
} from "@/src/lib/seo";

const title = "Lead Generation Services in Indore";
const description =
  "NextAd builds lead generation systems in Indore using paid campaigns, SEO, landing pages, WhatsApp inquiries, qualification, and conversion tracking.";
const path = "/services/lead-generation-services";

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path,
  keywords: [
    "Lead Generation Services in Indore",
    "Conversion Landing Pages India",
    ...DEFAULT_SEO_KEYWORDS,
  ],
});

export default function LeadGenerationPage() {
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
      <ServiceDetailPage serviceId="lead-generation" />
    </>
  );
}
