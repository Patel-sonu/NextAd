import type { Metadata } from "next";
import OwnerSection from "@/components/sections/OwnerSection";
import {
  AboutHero,
  GapSection,
  ScrollThread,
  ValuesSection,
} from "@/components/sections/AboutPageSections";
import { getOwnerProfile } from "@/src/lib/ownerProfile";
import { buildPageMetadata, DEFAULT_SEO_KEYWORDS } from "@/src/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  title: "About NextAd — Digital Marketing Agency Indore",
  description:
    "Learn about NextAd — Grow Beyond Limits. A growth-focused digital marketing company in Indore delivering clear strategy, relevant creative, and accountable reporting.",
  path: "/about-us",
  keywords: [
    ...DEFAULT_SEO_KEYWORDS,
    "about NextAd",
    "digital marketing company Indore",
  ],
});

export default async function AboutPage() {
  const ownerProfile = await getOwnerProfile();

  return (
    <div className="bg-[#030814] text-white selection:bg-[#F3292C] selection:text-white">
      <ScrollThread />
      <AboutHero />
      <GapSection />
      <ValuesSection />
      <OwnerSection theme="light" profile={ownerProfile} />
    </div>
  );
}
