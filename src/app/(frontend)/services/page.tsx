import type { Metadata } from "next";
import ServicesCatalog from "@/components/sections/ServicesCatalog";
import JsonLd from "@/components/ui/JsonLd";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from "@/src/lib/seo";
import { getPublishedFrontendServices } from "@/src/lib/services";

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  title: "All Services — Digital Marketing in Indore",
  description:
    "Explore NextAd services in Indore: SEO, Google Ads management, Meta Ads, social media creative, performance marketing, and lead generation systems.",
  path: "/services",
  keywords: [
    ...DEFAULT_SEO_KEYWORDS,
    "digital marketing services Indore",
    "full service marketing agency India",
  ],
});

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
