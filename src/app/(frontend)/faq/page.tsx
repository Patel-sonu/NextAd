import type { Metadata } from "next";
import { HelpCircle } from "lucide-react";
import { buildPageMetadata, DEFAULT_SEO_KEYWORDS } from "@/src/lib/seo";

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

const faqs = [
  {
    q: "How does NextAd measure and report progress?",
    a: "We believe in accountability—distinguishing mere activity from genuine business outcomes. We report in plain language on qualified leads, cost per lead, and revenue contribution rather than vanity impressions. You receive regular updates with clear next steps.",
  },
  {
    q: "Do you guarantee rankings, leads or revenue?",
    a: "No, and we are upfront about this. Reliable growth comes from disciplined testing, continuous learning, and executing strong creative with sound strategy—not hollow ranking guarantees. We focus on controllable factors: search intent, ad quality, offer relevance, and conversion paths.",
  },
  {
    q: "What makes NextAd different from traditional agencies?",
    a: "Our promise is built on three pillars: Clear Direction, Relevant Creative, and Measurable Progress. We explain our plans in plain language, ensure every creative choice supports a business objective, and maintain honest accountability throughout our work.",
  },
  {
    q: "How do we get started with NextAd?",
    a: "We begin with a free initial review or strategy call. We examine your current online presence, identify gaps where good service meets low visibility, and outline a practical plan for what comes next.",
  },
  {
    q: "Do you handle creative content and video reels?",
    a: "Yes. Our team handles creative strategy, short-form video hooks, ad graphics, and clear copy designed to capture attention and convert prospects into inquiries.",
  },
  {
    q: "Can you help Indore businesses looking to grow locally or nationally?",
    a: "Yes. We have deep roots in Indore and understand the local market context, while applying modern performance marketing practices to help you scale regionally and beyond.",
  },
];

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-[#071B3A] text-white pt-28 pb-24 sm:pt-36 sm:pb-32">
      <div className="mx-auto max-w-4xl px-6 sm:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#FF9B00] backdrop-blur-md">
            <HelpCircle size={14} /> Clear Answers
          </span>
          <h1 className="mt-5 font-[family-name:var(--font-playfair)] text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Frequently Asked Questions
          </h1>
          <p className="mt-4 text-base sm:text-lg text-gray-300">
            Plain-language answers about our digital growth process, communication, and deliverables.
          </p>
        </div>

        {/* Brand Theme FAQ Cards */}
        <div className="mt-14 space-y-6">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="rounded-2xl border border-[#1E3A6D] bg-[#0B1E3F] p-7 sm:p-8 text-white shadow-xl transition-all hover:border-[#F3292C]/40"
            >
              <h3 className="font-[family-name:var(--font-playfair)] text-lg sm:text-xl font-bold text-white">
                {faq.q}
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-gray-300">
                {faq.a}
              </p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
