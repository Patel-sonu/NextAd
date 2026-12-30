import type { Metadata } from "next";
import CMSServicePage from "@/components/sections/CMSServicePage";
import ServiceDetailPage from "@/components/sections/ServiceDetailPage";
import JsonLd from "@/components/ui/JsonLd";
import { resolvePageSeo } from "@/data/pageSeo";
import { getPageSeo } from "@/src/lib/pageSeo";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
  getServiceJsonLd,
} from "@/src/lib/seo";
import { getPublishedServiceBySlug } from "@/src/lib/services";

export const revalidate = 300;

const slug = "seo-services-indore";
const defaultTitle = "SEO Services in Indore";
const defaultDescription =
  "Improve website visibility with SEO services in Indore covering technical audits, on-page optimization, local SEO, content strategy, and Core Web Vitals.";
const path = `/services/${slug}`;

export async function generateMetadata(): Promise<Metadata> {
  const [cmsService, seoOverride] = await Promise.all([
    getPublishedServiceBySlug(slug),
    getPageSeo(path),
  ]);
  const resolved = resolvePageSeo(seoOverride, {
    path,
    title: cmsService?.title || defaultTitle,
    description:
      cmsService?.description ||
      cmsService?.intro ||
      cmsService?.focus ||
      defaultDescription,
  });

  return buildPageMetadata({
    title: resolved.title,
    description: resolved.description,
    path: resolved.slug,
    absoluteTitle: resolved.hasCustomTitle,
    keywords: [
      ...(cmsService ? [cmsService.title, cmsService.category] : []),
      "SEO Services in Indore",
      "Local SEO Indore",
      "Technical SEO India",
      ...DEFAULT_SEO_KEYWORDS,
    ].filter(Boolean),
  });
}

export default async function SEOPage() {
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
        <ServiceDetailPage serviceId="seo" />
      )}
    </>
  );
}
