import type { Metadata } from "next";
import ServiceDetailPage from "@/components/sections/ServiceDetailPage";
import JsonLd from "@/components/ui/JsonLd";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
  getServiceJsonLd,
} from "@/src/lib/seo";

const title = "SEO Services in Indore";
const description =
  "Improve website visibility with SEO services in Indore covering technical audits, on-page optimization, local SEO, content strategy, and Core Web Vitals.";
const path = "/services/seo-services-indore";

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path,
  keywords: [
    "SEO Services in Indore",
    "Local SEO Indore",
    "Technical SEO India",
    ...DEFAULT_SEO_KEYWORDS,
  ],
});

export default function SEOPage() {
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
      <ServiceDetailPage serviceId="seo" />
    </>
  );
}
