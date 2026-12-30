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

const slug = "google-ads-agency-indore";
const defaultTitle = "Google Ads Agency in Indore";
const defaultDescription =
  "NextAd manages Google Ads campaigns in Indore with keyword research, campaign architecture, conversion tracking, and transparent optimization.";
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
      "Google Ads Agency in Indore",
      "PPC Management Indore",
      "Search Ads India",
      ...DEFAULT_SEO_KEYWORDS,
    ].filter(Boolean),
  });
}

export default async function GoogleAdsPage() {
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
        <ServiceDetailPage serviceId="google-ads" />
      )}
    </>
  );
}
