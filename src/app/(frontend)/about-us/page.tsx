import type { Metadata } from "next";
import OwnerSection from "@/components/sections/OwnerSection";
import {
  AboutHero,
  GapSection,
  ScrollThread,
  ValuesSection,
} from "@/components/sections/AboutPageSections";
import JsonLd from "@/components/ui/JsonLd";
import { getOwnerProfile } from "@/src/lib/ownerProfile";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from "@/src/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  title: "About NextAd — Digital Marketing Agency Indore",
  description:
    "Learn about NextAd in Indore: our clear strategy, relevant creative, and accountable reporting approach. Meet our founder and explore how we work.",
  path: "/about-us",
  keywords: [
    ...DEFAULT_SEO_KEYWORDS,
    "about NextAd",
    "digital marketing company Indore",
  ],
});

export default async function AboutPage() {
  const ownerProfile = await getOwnerProfile();
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about-us" },
  ]);

  return (
    <div className="bg-[#030814] text-white selection:bg-[#F3292C] selection:text-white">
      <JsonLd data={breadcrumbJsonLd} />
      <ScrollThread />
      <AboutHero />
      <GapSection />
      <ValuesSection />
      <OwnerSection theme="light" profile={ownerProfile} />
    </div>
  );
}
