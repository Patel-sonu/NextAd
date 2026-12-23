import type { Metadata } from "next";
import CMSServicePage from "@/components/sections/CMSServicePage";
import ServiceDetailPage from "@/components/sections/ServiceDetailPage";
import JsonLd from "@/components/ui/JsonLd";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
  getServiceJsonLd,
} from "@/src/lib/seo";
import { getPublishedServiceBySlug } from "@/src/lib/services";

export const revalidate = 300;

const slug = "performance-marketing";
const defaultTitle = "Performance Marketing Agency in Indore";
const defaultDescription =
  "Improve paid marketing efficiency with performance marketing strategies covering campaign planning, conversion tracking, audience insights, and reporting.";
const path = `/services/${slug}`;

export async function generateMetadata(): Promise<Metadata> {
  const cmsService = await getPublishedServiceBySlug(slug);
  const title = cmsService?.title || defaultTitle;
  const description =
    cmsService?.description ||
    cmsService?.intro ||
    cmsService?.focus ||
    defaultDescription;

  return buildPageMetadata({
    title,
    description,
    path,
    keywords: [
      ...(cmsService ? [cmsService.title, cmsService.category] : []),
      "Performance Marketing Agency in Indore",
      "ROI Paid Acquisition",
      ...DEFAULT_SEO_KEYWORDS,
    ].filter(Boolean),
  });
}

export default async function PerformanceMarketingPage() {
  const cmsService = await getPublishedServiceBySlug(slug);
  const title = cmsService?.title || defaultTitle;
  const description =
    cmsService?.description ||
    cmsService?.intro ||
    cmsService?.focus ||
    defaultDescription;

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
      {cmsService ? (
        <CMSServicePage service={cmsService} />
      ) : (
        <ServiceDetailPage serviceId="performance-marketing" />
      )}
    </>
  );
}
