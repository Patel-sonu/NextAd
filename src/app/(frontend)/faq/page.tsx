import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, HelpCircle } from "lucide-react";
import FaqExplorer from "@/components/sections/FaqExplorer";
import JsonLd from "@/components/ui/JsonLd";
import { getActiveFaqCategories, getFaqItems } from "@/src/lib/faq";
import { getPublicContactDetails } from "@/src/lib/inquiries";
import { resolvePageSeo } from "@/data/pageSeo";
import { getPageSeo } from "@/src/lib/pageSeo";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from "@/src/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const seoOverride = await getPageSeo("/faq");
  const resolved = resolvePageSeo(seoOverride, {
    path: "/faq",
    title: "Digital Marketing FAQs — Indore",
    description:
      "Clear answers about NextAd SEO, Google Ads, Meta Ads, lead generation, creative content, and honest reporting in Indore. Read FAQs or book a call.",
  });

  return buildPageMetadata({
    title: resolved.title,
    description: resolved.description,
    path: resolved.slug,
    absoluteTitle: resolved.hasCustomTitle,
    keywords: [
      ...DEFAULT_SEO_KEYWORDS,
      "digital marketing FAQ",
      "SEO agency FAQ Indore",
    ],
  });
}

export const revalidate = 300;

export default async function FAQPage() {
  const [contact, faqItems] = await Promise.all([
    getPublicContactDetails(),
    getFaqItems(),
  ]);
  const activeFaqCategories = getActiveFaqCategories(faqItems);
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

      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center justify-center gap-2 text-xs text-white/55 sm:text-sm"
        >
          <Link href="/" className="transition-colors hover:text-white">
            Home
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page" className="font-medium text-white/90">
            FAQ
          </span>
        </nav>

        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#FF9B00] backdrop-blur-md">
            <HelpCircle size={14} aria-hidden="true" /> Clear Answers
          </span>
          <h1 className="mt-5 font-[family-name:var(--font-playfair)] text-[2rem] font-extrabold tracking-tight text-white sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-4 text-base text-gray-300 sm:text-lg">
            Plain-language answers about our digital growth process,
            communication, and deliverables.
          </p>
        </div>

        <FaqExplorer
          items={faqItems}
          categories={activeFaqCategories}
          whatsappNumber={contact.whatsappNumber}
        />
      </div>
    </div>
  );
}
