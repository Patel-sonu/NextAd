import type { Metadata } from "next";
import ServiceDetailPage from "@/components/sections/ServiceDetailPage";
import JsonLd from "@/components/ui/JsonLd";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
  getServiceJsonLd,
} from "@/src/lib/seo";

const title = "Performance Marketing Agency in Indore";
const description =
  "Improve paid marketing efficiency with performance marketing strategies covering campaign planning, conversion tracking, audience insights, and reporting.";
const path = "/services/performance-marketing";

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path,
  keywords: [
    "Performance Marketing Agency in Indore",
    "ROI Paid Acquisition",
    ...DEFAULT_SEO_KEYWORDS,
  ],
});

export default function PerformanceMarketingPage() {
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
      <ServiceDetailPage serviceId="performance-marketing" />
    </>
  );
}
