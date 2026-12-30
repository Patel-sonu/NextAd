import type { Metadata } from "next";
import ServicesCatalog from "@/components/sections/ServicesCatalog";
import JsonLd from "@/components/ui/JsonLd";
import { resolvePageSeo } from "@/data/pageSeo";
import { getPageSeo } from "@/src/lib/pageSeo";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from "@/src/lib/seo";
import { getPublishedFrontendServices } from "@/src/lib/services";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const seoOverride = await getPageSeo("/services");
  const resolved = resolvePageSeo(seoOverride, {
    path: "/services",
    title: "All Services — Digital Marketing in Indore",
    description:
      "Explore NextAd services in Indore: SEO, Google Ads management, Meta Ads, social media creative, performance marketing, and lead generation systems.",
  });

  return buildPageMetadata({
    title: resolved.title,
    description: resolved.description,
    path: resolved.slug,
    absoluteTitle: resolved.hasCustomTitle,
    keywords: [
      ...DEFAULT_SEO_KEYWORDS,
      "digital marketing services Indore",
      "full service marketing agency India",
    ],
  });
}

export default async function ServicesPage() {
  const services = await getPublishedFrontendServices();
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <ServicesCatalog services={services} />
    </>
  );
}
