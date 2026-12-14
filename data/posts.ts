export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogFAQ {
  question: string;
  answer: string;
}

export interface BlogAuthorProfile {
  id: string;
  slug: string;
  name: string;
  designation?: string;
  avatar?: string;
  bio?: string;
  linkedin?: string;
  instagram?: string;
  facebook?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string[];
  sections: BlogSection[];
  keyTakeaway?: string;
  faqs?: BlogFAQ[];
  category: string;
  categoryGroup: string;
  subcategory: string;
  date: string;
  readTime: string;
  image: string;
  author: string;
  authorUserId?: string;
  authorImage?: string;
  authorProfile?: BlogAuthorProfile;
  metaTitle?: string;
  metaDescription?: string;
  seoKeywords?: string;
  updatedAt?: string;
}

export const blogCategoryGroups = [
  {
    group: "Search Engine Optimization (SEO)",
    items: [
      "SEO Services",
      "Local SEO & Rankings",
      "AI Search (LLM & GEO)",
    ],
  },
  {
    group: "Paid Performance & Ads",
    items: [
      "Google Ads & PPC",
      "Meta & Social Ads",
      "Conversion Optimization",
    ],
  },
  {
    group: "Growth Strategy & Frameworks",
    items: [
      "3-3-3 Marketing Rule",
      "Agency Selection Guides",
      "E-Commerce Growth",
    ],
  },
] as const;

export const posts: BlogPost[] = [
  {
    id: "choose-digital-marketing-agency-india",
    title: "How to Choose the Right Digital Marketing Agency in India for Business Growth",
    slug: "choose-digital-marketing-agency-india",
    excerpt:
      "Learn how to choose the right Digital Marketing Agency in India for your business. Explore essential services, pricing clarity, expertise, and red flags.",
    content: [
      "Selecting a digital marketing partner is a business decision: the right fit can help you reach relevant customers and make growth easier to measure.",
      "Start by defining the outcome you need, such as more qualified enquiries, stronger search visibility, or a healthier online sales pipeline. Then compare agencies on the clarity of their plan, reporting, and how their work supports those outcomes.",
    ],
    sections: [
      {
        heading: "1. Clarify the Business Result You Want",
        paragraphs: [
          "An agency can recommend channels only after it understands your audience, margins, sales cycle, and current challenges. Ask how its proposed work will connect to a business result, not just reach or clicks.",
        ],
      },
      {
        heading: "2. Match the Services to Your Goals",
        paragraphs: [
          "Review whether the agency has the skills your plan needs, from search optimization and paid campaigns to content, social media, or website improvements. Choose a focused mix and ask how each service supports the customer journey.",
        ],
      },
      {
        heading: "3. Examine the Strategy Behind the Proposal",
        paragraphs: [
          "Ask for a plan that explains the audience, research, recommended tests, and a realistic timeline. It should show why each activity is relevant to your business.",
          "A strong partner also explains how results will shape the next decisions. Be cautious of guarantees that ignore competition, budget, or the work required to implement a strategy.",
        ],
      },
      {
        heading: "4. Get Clarity on Fees and Reporting",
        paragraphs: [
          "Before work begins, document management fees, media spend, deliverables, approval steps, and ownership of your accounts and assets. Agree on reporting frequency and define the measures of success in advance.",
        ],
      },
      {
        heading: "5. Assess Communication and Accountability",
        paragraphs: [
          "Ask who will manage your account, how often you will review progress, and how feedback about lead quality reaches the campaign team. Clear communication helps surface problems early and keeps activity connected to business priorities.",
        ],
      },
      {
        heading: "Why Work with NextAd?",
        paragraphs: [
          "NextAd brings search, paid campaigns, social content, and conversion planning together around the goals you set. Recommendations are shaped around your audience and growth stage rather than copied from a standard package.",
          "You get straightforward reporting, clear account ownership, and regular conversations about what to improve. The plan can evolve as results show which channels are creating useful opportunities.",
        ],
      },
      {
        heading: "Conclusion",
        paragraphs: [
          "Compare potential partners on relevant experience, strategy, communication, and total cost. Ask each team to show how it will measure progress and what it expects to learn in the first few months.",
          "Choose an agency whose approach fits your business and whose reporting makes results easy to understand. A clear initial roadmap is a practical way to evaluate the partnership.",
        ],
      },
    ],
    faqs: [
      {
        question: "How can I shortlist a digital marketing agency in India?",
        answer:
          "Compare relevant experience, the services proposed for your goals, reporting practices, communication, and total cost before deciding.",
      },
      {
        question: "Which digital marketing services can help a business grow?",
        answer:
          "The right mix depends on your audience and objectives. Common options include SEO, paid search and social campaigns, useful content, and website conversion improvements.",
      },
      {
        question: "What should an agency include in its performance reports?",
        answer:
          "Reports should connect channel activity to outcomes such as qualified enquiries, conversions, and cost. Where possible, include feedback on lead quality and sales progress.",
      },
      {
        question: "How long does it take to see results from digital marketing?",
        answer:
          "Paid campaign tests can produce early signals, while SEO and brand growth usually need sustained work over several months. Timing varies with competition, budget, and your starting point.",
      },
    ],
    category: "Business",
    categoryGroup: "Growth Strategy & Frameworks",
    subcategory: "Agency Selection Guides",
    date: "2026-11-24",
    readTime: "7 min read",
    image: "/images/blog-strategy.webp",
    author: "NextAd Team",
    metaTitle: "How to Choose the Right Digital Marketing Agency in India | NextAd",
    metaDescription:
      "Practical guide to choosing the right digital marketing agency in India. Compare SEO, Google Ads, Meta Ads, reporting clarity, and growth strategy with NextAd.",
    seoKeywords:
      "digital marketing agency India, choose digital marketing agency, Indore marketing agency, NextAd, SEO agency India, performance marketing",
  },
  {
    id: "professional-seo-services-indore",
    title: "How Professional SEO Services in Indore Help Businesses Get More Customers",
    slug: "professional-seo-services-indore",
    excerpt:
      "Understand how technical SEO, local map rankings, and intent-driven content turn everyday Google searches into steady customer inquiries.",
    content: [
      "When high-intent buyers search for your service in Indore, appearing in the top map pack and organic results builds immediate trust.",
      "Professional SEO connects site speed, clean architecture, Google Business Profile signals, and helpful service pages into an inbound engine.",
    ],
    sections: [
      {
        heading: "The Three Pillars of Local & Organic SEO",
        paragraphs: [
          "Sustainable rankings are never built on shortcuts. Google rewards fast, mobile-friendly websites paired with clear local relevance and genuine customer reviews.",
        ],
        bullets: [
          "Technical health: Core Web Vitals, clean schema, and crawlability",
          "On-page clarity: Dedicated pages matching exact customer searches",
          "Google Business Profile: Consistent NAP, categories, photos, and review velocity",
        ],
      },
    ],
    keyTakeaway:
      "Treat SEO as a compounding business asset — every optimized service page continues earning leads month after month.",
    category: "SEO",
    categoryGroup: "Search Engine Optimization (SEO)",
    subcategory: "SEO Services",
    date: "2026-11-12",
    readTime: "6 min read",
    image: "/images/blog-seo.webp",
    author: "NextAd Team",
    metaTitle: "Professional SEO Services in Indore for Business Growth | NextAd",
    metaDescription:
      "Discover how technical SEO, local Google Business Profile optimization, and search-intent content in Indore generate consistent organic customer inquiries.",
    seoKeywords:
      "SEO services in Indore, local SEO Indore, Google Business Profile optimization, technical SEO agency India, NextAd SEO",
  },
  {
    id: "plan-google-ads-budget",
    title: "How to Plan a Google Ads Budget with Confidence and Lower CPA",
    slug: "plan-google-ads-budget",
    excerpt:
      "Use your business goals, search volume, and conversion math to structure a high-intent Google Ads budget that avoids wasted clicks.",
    content: [
      "A useful advertising budget begins with a clear outcome — whether calls, qualified form inquiries, or booked consultations.",
      "Sculpting negative keywords and tightly grouping ad sets protects your budget from irrelevant searches from day one.",
    ],
    sections: [
      {
        heading: "Start With Conversion Math, Not Guesswork",
        paragraphs: [
          "Work backward from what a qualified lead is worth to your business and how many leads your sales team can handle each week.",
        ],
        bullets: [
          "Separate high-intent exact/phrase search terms from broad discovery",
          "Review search terms weekly to add negative keywords",
          "Track real calls and form completions inside Google Ads",
        ],
      },
    ],
    keyTakeaway:
      "Tight search intent control and weekly negative keyword pruning lower cost per qualified lead fast.",
    category: "Google Ads",
    categoryGroup: "Paid Performance & Ads",
    subcategory: "Google Ads & PPC",
    date: "2026-10-22",
    readTime: "5 min read",
    image: "/images/blog-ads.webp",
    author: "NextAd Team",
    metaTitle: "How to Plan a Google Ads Budget & Lower CPA | NextAd Indore",
    metaDescription:
      "Learn how to structure high-intent Google Ads budgets, manage negative keywords, and track qualified leads to lower cost per acquisition.",
    seoKeywords:
      "Google Ads agency Indore, Google Ads budget planning, lower CPA PPC, search ads management India, lead generation Google Ads, NextAd",
  },
];
