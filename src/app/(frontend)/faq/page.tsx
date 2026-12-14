import type { Metadata } from "next";
import { HelpCircle } from "lucide-react";
import FaqExplorer from "@/components/sections/FaqExplorer";
import JsonLd from "@/components/ui/JsonLd";
import { activeFaqCategories, faqItems } from "@/data/faq";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from "@/src/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Digital Marketing FAQs — Indore",
  description:
    "Answers about SEO, Google Ads, Meta Ads, digital marketing agency selection, lead generation, timelines, and NextAd services in Indore.",
  path: "/faq",
  keywords: [
    ...DEFAULT_SEO_KEYWORDS,
    "digital marketing FAQ",
    "SEO agency FAQ Indore",
  ],
});

export default function FAQPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "FAQ", path: "/faq" },
  ]);

  return (
    <div className="min-h-screen bg-[#071B3A] pb-24 pt-28 text-white sm:pb-32 sm:pt-36">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={faqJsonLd} />

      <div className="mx-auto max-w-[1380px] px-6 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#FF9B00] backdrop-blur-md">
            <HelpCircle size={14} aria-hidden="true" /> Clear Answers
          </span>
          <h1 className="mt-5 font-[family-name:var(--font-playfair)] text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-4 text-base text-gray-300 sm:text-lg">
            Plain-language answers about our digital growth process,
            communication, and deliverables.
          </p>
        </div>

        <FaqExplorer items={faqItems} categories={activeFaqCategories} />
      </div>
    </div>
  );
}
