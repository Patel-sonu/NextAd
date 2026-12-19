import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import Services from "@/components/sections/Services";
import { getPublishedBlogPosts } from "@/src/lib/blogPosts";
import { getHeroSectionContent } from "@/src/lib/heroSection";
import { getPublicContactDetails } from "@/src/lib/inquiries";
import { getOwnerProfile } from "@/src/lib/ownerProfile";
import { buildPageMetadata, DEFAULT_SEO_KEYWORDS } from "@/src/lib/seo";
import { getPublishedFrontendServices } from "@/src/lib/services";

const WhyChooseUs = dynamic(() => import("@/components/sections/WhyChooseUs"));
const Process = dynamic(() => import("@/components/sections/Process"));
const OwnerSection = dynamic(() => import("@/components/sections/OwnerSection"));
const HomeBlogTeaser = dynamic(
  () => import("@/components/sections/HomeBlogTeaser"),
);
const ContactSection = dynamic(
  () => import("@/components/sections/ContactSection"),
);

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  title: "Digital Marketing Agency in Indore | NextAd",
  description:
    "Digital marketing agency in Indore offering SEO, Google Ads, Meta Ads, social media, and lead generation built for measurable business growth.",
  path: "/",
  absoluteTitle: true,
  keywords: [
    ...DEFAULT_SEO_KEYWORDS,
    "best digital marketing agency Indore",
    "digital growth partner India",
  ],
});

export default async function Home() {
  const [
    heroContent,
    publishedServices,
    ownerProfile,
    publishedPosts,
    contactDetails,
  ] = await Promise.all([
    getHeroSectionContent(),
    getPublishedFrontendServices(),
    getOwnerProfile(),
    getPublishedBlogPosts(),
    getPublicContactDetails(),
  ]);

  return (
    <div className="selection:bg-[#F3292C] selection:text-white">
      <Hero title={heroContent.title} description={heroContent.description} />
      <Marquee />
      <Services initialServices={publishedServices} />
      <WhyChooseUs />
      <Process />
      <OwnerSection variant="strip" profile={ownerProfile} />
      <HomeBlogTeaser posts={publishedPosts} />
      <ContactSection variant="compact" initialContact={contactDetails} />
    </div>
  );
}
