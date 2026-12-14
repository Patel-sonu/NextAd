export interface PortfolioResultMetric {
  label: string
  value: string
}

export interface PortfolioSection {
  heading: string
  paragraphs: string[]
  bullets: string[]
}

export interface PortfolioItem {
  id: string
  title: string
  slug: string
  client: string
  category: string
  industry: string
  metricLabel: string
  metricValue: string
  summary: string
  image: string
  gallery: string[]
  challenge: string
  solution: string
  deliverables: string[]
  results: PortfolioResultMetric[]
  sections: PortfolioSection[]
  testimonialQuote?: string
  testimonialAuthor?: string
  liveUrl?: string
  completedDate: string
  featured?: boolean
  updatedAt?: string
}

export const defaultPortfolioItems: PortfolioItem[] = [
  {
    id: 'multi-clinic-inquiry-engine',
    title: 'Multi-Clinic Inquiry Engine',
    slug: 'multi-clinic-inquiry-engine',
    client: 'Regional Multispecialty Clinics (Indore)',
    category: 'Healthcare • Lead Generation',
    industry: 'Healthcare',
    metricLabel: 'Qualified Patient Calls',
    metricValue: '3.4x Growth',
    summary:
      'Rebuilt local SEO, Google Ads search structure, and WhatsApp routing to turn local searches into booked patient consultations.',
    image: '/images/blog-seo.webp',
    gallery: ['/images/blog-seo.webp', '/images/blog-strategy.webp'],
    challenge:
      'Patients searching for specialty treatments were finding aggregator directories instead of the clinic, while paid search clicks went to slow generic pages with no WhatsApp booking path.',
    solution:
      'We built dedicated treatment landing pages, optimized Google Business Profiles across branches, restructured Search campaigns around high-intent symptom and city keywords, and added instant WhatsApp & call tracking.',
    deliverables: [
      'Google Business Profile optimization across clinic locations',
      'High-intent Google Search campaign architecture & negative keyword shielding',
      'Mobile-first treatment landing pages with instant WhatsApp consultation booking',
      'Call & form conversion tracking dashboard',
    ],
    results: [
      { label: 'Qualified Calls', value: '3.4x' },
      { label: 'Cost Per Inquiry', value: '-38%' },
      { label: 'Map Pack Top-3 Keywords', value: '24+' },
    ],
    sections: [
      {
        heading: '1. Fixing Local Visibility & Map Signals',
        paragraphs: [
          'Healthcare decisions happen quickly and close to home. We standardized clinic citations, expanded service categories, and created localized treatment pages aligned to how patients actually search in Indore.',
        ],
        bullets: [
          'Structured FAQ and LocalBusiness schema on core treatment pages',
          'Weekly Google Business Profile updates and review-request workflow',
        ],
      },
      {
        heading: '2. High-Intent Search & Frictionless Booking',
        paragraphs: [
          'Instead of bidding on broad terms, ad groups were segmented by high-intent procedures and routed directly to fast consultation forms and click-to-WhatsApp flows.',
        ],
        bullets: [
          'Separate exact/phrase ad groups per specialty',
          'Weekly search-term pruning to eliminate wasted ad spend',
        ],
      },
    ],
    testimonialQuote:
      'Within the first 60 days our reception desk noticed a clear jump in genuine consultation calls rather than random price inquiries.',
    testimonialAuthor: 'Clinic Operations Lead',
    completedDate: '2026-10-18',
    featured: true,
  },
  {
    id: 'high-intent-project-launch-funnel',
    title: 'High-Intent Project Launch Funnel',
    slug: 'high-intent-project-launch-funnel',
    client: 'Residential & Commercial Developers',
    category: 'Real Estate • Paid Media',
    industry: 'Real Estate',
    metricLabel: 'Cost Per Qualified Lead',
    metricValue: '42% Lower CPL',
    summary:
      'Paired hook-driven video reels with segmented Meta lead qualification and dedicated landing pages to drive verified site visits.',
    image: '/images/blog-ads.webp',
    gallery: ['/images/blog-ads.webp', '/images/blog-strategy.webp'],
    challenge:
      'Standard Facebook lead forms were generating high volume but low buyer intent, forcing the sales team to spend hours calling unresponsive contacts.',
    solution:
      'We produced project-walkthrough reel hooks, added qualifying budget & configuration steps in the lead flow, and built a dedicated landing page backed by remarketing proof ads.',
    deliverables: [
      'Video reel creative scripts & hook variations for Meta Ads',
      'Intent-filtered lead qualification & CRM/WhatsApp routing',
      'Dedicated project showcase landing page with floor-plan highlights',
      'Warm retargeting sequence for video viewers and page visitors',
    ],
    results: [
      { label: 'Cost Per Qualified Lead', value: '-42%' },
      { label: 'Site Visit Booking Rate', value: '2.6x' },
      { label: 'Creative Angles Tested', value: '18' },
    ],
    sections: [
      {
        heading: '1. Creative Hooks Built Around Buyer Priorities',
        paragraphs: [
          'Rather than generic luxury adjectives, each ad spoke directly to connectivity, possession timeline, and neighborhood value.',
        ],
        bullets: [
          '3-second location and lifestyle hooks for Instagram Reels',
          'Carousel proof ads highlighting layout clarity and pricing transparency',
        ],
      },
      {
        heading: '2. Lead Quality Filtering Before Sales Handoff',
        paragraphs: [
          'Adding two smart qualification questions filtered out casual browsers and gave the sales team context before the very first callback.',
        ],
        bullets: [],
      },
    ],
    testimonialQuote:
      'Our sales team spent less time chasing cold numbers and booked significantly more weekend site visits.',
    testimonialAuthor: 'Project Marketing Director',
    completedDate: '2026-09-28',
    featured: true,
  },
  {
    id: 'creative-testing-scale-system',
    title: 'Creative Testing & Scale System',
    slug: 'creative-testing-scale-system',
    client: 'Indian D2C & Retail Brand',
    category: 'Retail & D2C • Full Funnel',
    industry: 'Retail & E-Commerce',
    metricLabel: 'Return on Ad Spend',
    metricValue: 'Consistent ROAS',
    summary:
      'Structured weekly creative sprints and retargeting flows to move beyond random post boosting into predictable online sales.',
    image: '/images/blog-strategy.webp',
    gallery: ['/images/blog-strategy.webp', '/images/blog-ads.webp'],
    challenge:
      'Boosting Instagram posts created unpredictable spikes in engagement without sustainable order volume or clear visibility into profitable SKUs.',
    solution:
      'We separated prospecting and catalog retargeting inside Meta Ads Manager, introduced weekly creative testing batches, and paired Google Shopping with WhatsApp cart recovery.',
    deliverables: [
      'Full-funnel Meta Ads Manager & Google Shopping structure',
      'Weekly UGC & static creative testing sprints',
      'Dynamic product catalog retargeting & cart-recovery flows',
      'Unit-economics and blended MER reporting',
    ],
    results: [
      { label: 'Blended MER', value: '3.8x' },
      { label: 'Repeat Order Share', value: '+31%' },
      { label: 'Wasted Boost Spend', value: '0%' },
    ],
    sections: [
      {
        heading: '1. Replacing Post Boosts With Structured Sprints',
        paragraphs: [
          'Every week we tested 3–4 fresh angles—problem-solution, founder story, and customer unboxing—graduating only top performers into scaling budgets.',
        ],
        bullets: [
          'Hero SKU acquisition separated from catalog retargeting',
          'Clear creative fatigue rules to protect CPA',
        ],
      },
    ],
    completedDate: '2026-09-05',
    featured: true,
  },
]
