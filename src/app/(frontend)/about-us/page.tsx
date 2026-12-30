import type { Metadata } from "next";
import OwnerSection from "@/components/sections/OwnerSection";
import {
  AboutHero,
  GapSection,
  ScrollThread,
  ValuesSection,
} from "@/components/sections/AboutPageSections";
import JsonLd from "@/components/ui/JsonLd";
import { resolvePageSeo } from "@/data/pageSeo";
import { getAboutUsContent } from "@/src/lib/aboutUs";
import { getOwnerProfile } from "@/src/lib/ownerProfile";
import { getPageSeo } from "@/src/lib/pageSeo";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from "@/src/lib/seo";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const seoOverride = await getPageSeo("/about-us");
  const resolved = resolvePageSeo(seoOverride, {
    path: "/about-us",
    title: "About NextAd — Digital Marketing Agency Indore",
    description:
      "Learn about NextAd in Indore: our clear strategy, relevant creative, and accountable reporting approach. Meet our founder and explore how we work.",
  });

  return buildPageMetadata({
    title: resolved.title,
    description: resolved.description,
    path: resolved.slug,
    absoluteTitle: resolved.hasCustomTitle,
    keywords: [
      ...DEFAULT_SEO_KEYWORDS,
      "about NextAd",
      "digital marketing company Indore",
    ],
  });
}

export default async function AboutPage() {
  const [aboutContent, ownerProfile] = await Promise.all([
    getAboutUsContent(),
    getOwnerProfile(),
  ]);
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about-us" },
  ]);

  return (
    <div className="bg-[#030814] text-white selection:bg-[#F3292C] selection:text-white">
      <JsonLd data={breadcrumbJsonLd} />
      <ScrollThread />
      <AboutHero
        title={aboutContent.title}
        description={aboutContent.description}
      />
      <GapSection />
      <ValuesSection />
      <OwnerSection theme="light" profile={ownerProfile} />
    </div>
  );
}
