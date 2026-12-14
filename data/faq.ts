export type FaqCategory =
  | "General"
  | "SEO"
  | "Google Ads"
  | "Meta & Social"
  | "Creative"
  | "Process & Reporting";

export type FaqItem = {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  links?: { label: string; href: string }[];
};

export const faqItems: FaqItem[] = [
  // Existing FAQ questions & answers preserved from the original /faq page
  {
    id: "measure-report-progress",
    category: "Process & Reporting",
    question: "How does NextAd measure and report progress?",
    answer:
      "We believe in accountability—distinguishing mere activity from genuine business outcomes. We report in plain language on qualified leads, cost per lead, and revenue contribution rather than vanity impressions. You receive regular updates with clear next steps.",
    links: [{ label: "Performance Marketing", href: "/services/performance-marketing" }],
  },
  {
    id: "guarantees",
    category: "Process & Reporting",
    question: "Do you guarantee rankings, leads or revenue?",
    answer:
      "No, and we are upfront about this. We do not guarantee rankings, leads or revenue; we report honestly. Reliable growth comes from disciplined testing, continuous learning, and executing strong creative with sound strategy—not hollow ranking guarantees. We focus on controllable factors: search intent, ad quality, offer relevance, and conversion paths.",
    links: [{ label: "Performance Marketing", href: "/services/performance-marketing" }],
  },
  {
    id: "what-makes-nextad-different",
    category: "General",
    question: "What makes NextAd different from traditional agencies?",
    answer:
      "Our promise is built on three pillars: Clear Direction, Relevant Creative, and Measurable Progress. We explain our plans in plain language, ensure every creative choice supports a business objective, and maintain honest accountability throughout our work.",
    links: [{ label: "About NextAd", href: "/about-us" }],
  },
  {
    id: "how-to-get-started",
    category: "General",
    question: "How do we get started with NextAd?",
    answer:
      "We begin with a free initial review or strategy call. We examine your current online presence, identify gaps where good service meets low visibility, and outline a practical plan for what comes next.",
    links: [{ label: "Book a Strategy Call", href: "/contact-us" }],
  },
  {
    id: "creative-content-reels",
    category: "Creative",
    question: "Do you handle creative content and video reels?",
    answer:
      "Yes. Our team handles creative strategy, short-form video hooks, ad graphics, and clear copy designed to capture attention and convert prospects into inquiries.",
    links: [
      {
        label: "Social Media Marketing",
        href: "/services/social-media-marketing-indore",
      },
    ],
  },
  {
    id: "indore-local-national-growth",
    category: "General",
    question:
      "Can you help Indore businesses looking to grow locally or nationally?",
    answer:
      "Yes. We have deep roots in Indore and understand the local market context, while applying modern performance marketing practices to help you scale regionally and beyond.",
    links: [{ label: "SEO Services in Indore", href: "/services/seo-services-indore" }],
  },

  // Additional FAQs restated directly from existing NextAd service & process pages
  {
    id: "seo-local-google-business-profile",
    category: "SEO",
    question: "What does NextAd's SEO and local search service cover?",
    answer:
      "We strengthen technical site foundations so search engines can understand your website, build content around real search intent, and improve local search and Google Business Profile visibility in Indore and your target markets. We do not guarantee rankings, leads or revenue; we report honestly on progress.",
    links: [{ label: "SEO Services in Indore", href: "/services/seo-services-indore" }],
  },
  {
    id: "google-ads-intent-tracking",
    category: "Google Ads",
    question: "How does NextAd run Google Ads and track leads?",
    answer:
      "We structure tightly themed campaigns around high-intent searches, apply negative keywords to reduce wasted clicks, connect ads to clear landing pages, and track phone calls, form submissions, and WhatsApp inquiries rather than clicks alone.",
    links: [
      { label: "Google Ads Agency Indore", href: "/services/google-ads-agency-indore" },
      { label: "Lead Generation Services", href: "/services/lead-generation-services" },
    ],
  },
  {
    id: "meta-ads-instagram-facebook",
    category: "Meta & Social",
    question:
      "How does NextAd approach Meta Ads on Instagram and Facebook?",
    answer:
      "Instead of boosting posts randomly, we plan audiences and offers around a clear goal, build thumb-stopping creative hooks, run structured tests, and measure results from click through to genuine inquiries.",
    links: [
      { label: "Meta Ads Agency Indore", href: "/services/meta-ads-agency-indore" },
      { label: "Lead Generation Services", href: "/services/lead-generation-services" },
    ],
  },
  {
    id: "nextad-workflow-process",
    category: "Process & Reporting",
    question: "What is NextAd's process for planning and optimizing campaigns?",
    answer:
      "We follow five focused steps: Discover (understand your business, audience, and challenges), Plan (set clear priorities and success measures), Launch (roll out campaigns), Optimise (refine continuously using performance data), and Grow (share honest results and expand on what works). We do not guarantee rankings, leads or revenue; we report honestly throughout.",
    links: [
      { label: "View All Services", href: "/services" },
      { label: "About NextAd", href: "/about-us" },
    ],
  },
];

const ORDERED_CATEGORIES: FaqCategory[] = [
  "General",
  "SEO",
  "Google Ads",
  "Meta & Social",
  "Creative",
  "Process & Reporting",
];

export const activeFaqCategories: FaqCategory[] = ORDERED_CATEGORIES.filter(
  (category) => faqItems.some((item) => item.category === category),
);
