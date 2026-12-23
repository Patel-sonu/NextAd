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

const slug = "lead-generation-services";
const defaultTitle = "Lead Generation Services in Indore";
const defaultDescription =
  "NextAd builds lead generation systems in Indore using paid campaigns, SEO, landing pages, WhatsApp inquiries, qualification, and conversion tracking.";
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
      "Lead Generation Services in Indore",
      "Conversion Landing Pages India",
      ...DEFAULT_SEO_KEYWORDS,
    ].filter(Boolean),
  });
}

export default async function LeadGenerationPage() {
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
        <ServiceDetailPage serviceId="lead-generation" />
      )}
    </>
  );
}
