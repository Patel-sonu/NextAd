export interface ServiceDetailContent {
  title: string;
  eyebrow: string;
  intro: string;
  focus: string;
  accent: string;
  secondary: string;
  background: string;
  surface: string;
  backgroundPattern: "network" | "wave" | "orbit" | "sparkles" | "bars" | "route";
  layout: "editorial" | "reverse" | "featured" | "timeline" | "process-first";
  sections: {
    title: string;
    description: string;
    points: string[];
  }[];
  process: {
    title: string;
    description: string;
  }[];
  outcomes: string[];
  faqs: {
    question: string;
    answer: string;
  }[];
}

export const serviceDetails: Record<string, ServiceDetailContent> = {
  seo: {
    title: "SEO Services in Indore",
    eyebrow: "Search visibility & local intent",
    intro:
      "Help the right customers discover your business when they are actively searching. Our SEO work connects technical site health, useful content, and local visibility into a sustainable search strategy.",
    focus:
      "Build a stronger organic presence with a clear plan for what to fix, what to publish, and how to measure progress.",
    accent: "#48A9FF",
    secondary: "#8FE8FF",
    background: "#071725",
    surface: "#10283A",
    backgroundPattern: "network",
    layout: "editorial",
    sections: [
      {
        title: "Technical foundations that search engines can understand",
        description:
          "A strong SEO program begins with a site that can be crawled, indexed, and used comfortably on mobile. We identify structural issues that make important pages difficult to find or slow to use.",
        points: [
          "Review crawlability, indexation, redirects, and internal linking",
          "Prioritize page speed, mobile usability, and Core Web Vitals",
          "Organize service pages and structured data around clear site architecture",
        ],
      },
      {
        title: "Content built around real search intent",
        description:
          "Keyword lists are only useful when they reflect what customers need to know. We map topics to the questions people ask at each stage, then improve pages so they are clear, useful, and easy to navigate.",
        points: [
          "Map search themes to the right service and location pages",
          "Improve page titles, headings, copy, and internal links",
          "Plan helpful content that supports decisions instead of repeating keywords",
        ],
      },
      {
        title: "Local search that supports real-world discovery",
        description:
          "For businesses serving Indore and nearby areas, local SEO helps connect search visibility to calls, directions, and enquiries. Consistent business information and useful local pages make that journey easier.",
        points: [
          "Improve Google Business Profile completeness and relevance",
          "Align business details across important local listings",
          "Track local visibility alongside calls, visits, and qualified enquiries",
        ],
      },
    ],
    process: [
      {
        title: "Audit",
        description:
          "Review the site, search visibility, competitors, and current conversion paths.",
      },
      {
        title: "Prioritize",
        description:
          "Build a roadmap that sequences technical fixes, page improvements, and content.",
      },
      {
        title: "Improve",
        description:
          "Measure organic visibility and enquiry quality, then refine the roadmap over time.",
      },
    ],
    outcomes: [
      "A clearer technical and content roadmap",
      "More relevant visibility for priority searches",
      "Reporting tied to enquiries and useful business actions",
    ],
    faqs: [
      {
        question: "How soon can SEO show results?",
        answer:
          "SEO usually compounds over time. Timing depends on competition, site condition, and how quickly improvements can be implemented, so progress is reviewed in stages.",
      },
      {
        question: "Do you provide local SEO in Indore?",
        answer:
          "Yes. Local work can include Google Business Profile improvements, location pages, local search intent, and measurement for calls and enquiries.",
      },
      {
        question: "Can SEO guarantee a number-one ranking?",
        answer:
          "No responsible provider can guarantee a specific ranking. We focus on sound improvements, relevant visibility, and transparent progress reporting.",
      },
    ],
  },
  "google-ads": {
    title: "Google Ads Agency in Indore",
    eyebrow: "High-intent search acquisition",
    intro:
      "Reach people who are already looking for a product or service like yours. We plan and manage Google Ads around audience intent, useful landing pages, and reliable conversion measurement.",
    focus:
      "Make campaign decisions from qualified outcomes—not clicks in isolation.",
    accent: "#55C6A9",
    secondary: "#C2E98C",
    background: "#071D1B",
    surface: "#102D28",
    backgroundPattern: "wave",
    layout: "reverse",
    sections: [
      {
        title: "Campaign structure shaped by intent",
        description:
          "Search terms signal different needs. We separate themes and campaign goals so budgets, ads, and landing pages match what a potential customer is trying to do.",
        points: [
          "Research search themes and group keywords by intent",
          "Set up campaigns, locations, budgets, and exclusions deliberately",
          "Review search terms to reduce irrelevant spend",
        ],
      },
      {
        title: "Ads and landing pages that make the next step clear",
        description:
          "An ad should make a relevant promise and the landing page should continue that message. We refine calls to action and page flow so visitors understand the offer and know how to enquire.",
        points: [
          "Write and test ad messages around customer needs",
          "Align landing page content with the search and campaign",
          "Reduce friction in forms, calls, and other enquiry routes",
        ],
      },
      {
        title: "Tracking and optimization you can understand",
        description:
          "Reliable measurement makes it possible to distinguish useful leads from activity that only looks busy. We review campaign performance regularly and explain what is changing and why.",
        points: [
          "Measure form submissions, calls, and agreed conversion actions",
          "Review lead quality with your team where feedback is available",
          "Adjust bids, budgets, targeting, and creative based on evidence",
        ],
      },
    ],
    process: [
      {
        title: "Plan",
        description:
          "Clarify goals, target areas, budget, search demand, and measurement needs.",
      },
      {
        title: "Launch",
        description:
          "Build the account structure, conversion tracking, ads, and landing page plan.",
      },
      {
        title: "Optimize",
        description:
          "Use search-term and conversion data to improve efficiency and lead relevance.",
      },
    ],
    outcomes: [
      "Campaigns aligned to high-intent searches",
      "Clear visibility into spend and conversion actions",
      "Ongoing optimization based on lead and campaign data",
    ],
    faqs: [
      {
        question: "How much should I spend on Google Ads?",
        answer:
          "A sensible budget depends on market demand, competition, service value, and the number of leads you can handle. We use these inputs to recommend a test budget.",
      },
      {
        question: "Can Google Ads deliver leads quickly?",
        answer:
          "Campaigns can begin reaching searchers soon after launch, but performance needs careful tracking and refinement before conclusions are drawn.",
      },
      {
        question: "Will I retain access to my ad account?",
        answer:
          "Yes. Account access and transparent reporting are important so you can review campaign activity and retain control of your business assets.",
      },
    ],
  },
  "meta-ads": {
    title: "Meta Ads Agency in Indore",
    eyebrow: "Facebook & Instagram advertising",
    intro:
      "Use Meta advertising to introduce your offer, build consideration, and bring interested people back to take action. We pair audience planning with creative testing and clear conversion measurement.",
    focus:
      "Create campaigns that learn which messages and audiences generate meaningful responses.",
    accent: "#A77BFF",
    secondary: "#FF79B7",
    background: "#170F2D",
    surface: "#261940",
    backgroundPattern: "orbit",
    layout: "featured",
    sections: [
      {
        title: "Audience and offer planning",
        description:
          "Effective social advertising starts with a clear reason for someone to care. We define the audience, offer, and action each campaign is designed to support.",
        points: [
          "Map audience groups to business goals and buying stages",
          "Choose lead, website, or catalogue campaign objectives carefully",
          "Plan retargeting around consent-aware first-party signals",
        ],
      },
      {
        title: "Creative that earns attention",
        description:
          "A campaign needs a steady supply of relevant ideas, not a single ad expected to work forever. We develop and test hooks, formats, and calls to action based on the audience and offer.",
        points: [
          "Create concepts for Reels, Stories, feeds, and carousels",
          "Test different opening messages and value propositions",
          "Keep creative aligned with the landing page and brand voice",
        ],
      },
      {
        title: "Measurement from click to enquiry",
        description:
          "We make the path from ad engagement to enquiry easier to evaluate. Campaign reviews consider cost, conversion quality, and the feedback your sales team can share.",
        points: [
          "Configure agreed pixel and conversion events",
          "Review forms, WhatsApp routes, and website conversion flow",
          "Refresh audiences and creative as performance changes",
        ],
      },
    ],
    process: [
      {
        title: "Discover",
        description:
          "Understand the offer, customer, buying journey, and available creative assets.",
      },
      {
        title: "Test",
        description:
          "Launch focused audience and creative variations with clear conversion tracking.",
      },
      {
        title: "Refine",
        description:
          "Scale useful combinations and refresh weak or fatigued creative.",
      },
    ],
    outcomes: [
      "A repeatable approach to audience and creative testing",
      "Campaigns connected to clear enquiry paths",
      "Reporting that includes lead quality where available",
    ],
    faqs: [
      {
        question: "Are Meta Ads right for every business?",
        answer:
          "Meta can suit many businesses, but fit depends on audience behavior, offer, creative, and conversion path. We assess those factors before recommending a campaign.",
      },
      {
        question: "Do you create ad creatives?",
        answer:
          "Creative planning is part of the service. The production scope—such as copy, static designs, or short-form video—is agreed around your campaign needs.",
      },
      {
        question: "How do you judge campaign success?",
        answer:
          "We agree on the conversion goal first, then review cost, volume, and lead relevance rather than relying on reach or engagement alone.",
      },
    ],
  },
  "creative-content": {
    title: "Social Media Marketing Agency in Indore",
    eyebrow: "Brand building & community",
    intro:
      "Build a consistent social presence with useful content, a recognizable brand voice, and a plan for engaging the people you want to reach. Our social media work connects publishing to clear business objectives.",
    focus:
      "Turn posting into a considered content system for awareness, trust, and action.",
    accent: "#FF9B64",
    secondary: "#FFD16B",
    background: "#20151B",
    surface: "#302126",
    backgroundPattern: "sparkles",
    layout: "timeline",
    sections: [
      {
        title: "A content strategy with a clear purpose",
        description:
          "A strong calendar balances what your audience wants to learn with what your business needs to communicate. We set themes and formats that make the brand easier to recognize and understand.",
        points: [
          "Define audience groups, content pillars, and channel priorities",
          "Plan a practical calendar around launches and business moments",
          "Keep messaging consistent across posts, captions, and calls to action",
        ],
      },
      {
        title: "Creative formats built for social channels",
        description:
          "People experience each platform differently. We shape short-form video, carousels, and static content for the way audiences browse while keeping the message clear and on-brand.",
        points: [
          "Develop concepts for Reels, Stories, carousels, and posts",
          "Write concise captions and clear next steps",
          "Adapt approved brand assets for the formats being used",
        ],
      },
      {
        title: "Publishing, engagement, and learning",
        description:
          "Consistency is easier when publishing and community responses are planned. Regular reviews show which topics earn meaningful attention and where the content plan can improve.",
        points: [
          "Coordinate publishing and basic community response workflows",
          "Review reach, saves, interactions, and relevant site actions",
          "Use audience response to refine future content themes",
        ],
      },
    ],
    process: [
      {
        title: "Position",
        description:
          "Set the audience, channel roles, brand voice, and content priorities.",
      },
      {
        title: "Create",
        description:
          "Build a practical calendar and produce content for the selected formats.",
      },
      {
        title: "Learn",
        description:
          "Review audience response and update the next cycle of content.",
      },
    ],
    outcomes: [
      "A consistent and recognizable social presence",
      "Content planned around audience questions and business priorities",
      "Clearer insight into what earns useful engagement",
    ],
    faqs: [
      {
        question: "Which social platforms should my business use?",
        answer:
          "Choose platforms based on where your customers spend time and what content your team can sustain. A focused presence is often more useful than trying to post everywhere.",
      },
      {
        question: "How often should a business publish?",
        answer:
          "The right cadence depends on resources, audience expectations, and content quality. We plan a consistent schedule that your team can maintain.",
      },
      {
        question: "Does social media marketing include paid ads?",
        answer:
          "Organic social management and paid Meta campaigns can work together, but they are different scopes. We clarify the channels and deliverables in the plan.",
      },
    ],
  },
  "performance-marketing": {
    title: "Performance Marketing Agency in Indore",
    eyebrow: "Accountable growth",
    intro:
      "Bring paid channels, measurement, and conversion improvements into one accountable plan. Performance marketing focuses on how campaigns contribute to qualified opportunities—not just the amount of activity they generate.",
    focus:
      "Connect channel decisions to the customer journey and the economics of your business.",
    accent: "#51B9D2",
    secondary: "#839BFF",
    background: "#091A25",
    surface: "#122A37",
    backgroundPattern: "bars",
    layout: "reverse",
    sections: [
      {
        title: "Plan around business economics",
        description:
          "Marketing targets should reflect what makes a customer valuable to your business. We clarify margins, lead capacity, sales cycle, and acceptable acquisition costs before recommending where to invest.",
        points: [
          "Define goals and the measures that indicate useful progress",
          "Review channel roles, budget, and customer acquisition assumptions",
          "Prioritize qualified outcomes over surface-level activity",
        ],
      },
      {
        title: "Measure the full conversion path",
        description:
          "Good optimization depends on reliable signals. We review how people move from an ad or search result to a landing page, enquiry, and—where data is available—sales outcome.",
        points: [
          "Set up consistent conversion events and campaign naming",
          "Check landing pages and enquiry routes for friction",
          "Connect lead feedback to campaign and audience decisions",
        ],
      },
      {
        title: "Improve through structured testing",
        description:
          "A disciplined testing cycle makes it easier to learn what is working. We document changes, review the results, and shift effort toward the strongest opportunities.",
        points: [
          "Test creative, audience, keywords, and landing page elements",
          "Review performance over an appropriate period",
          "Share clear recommendations and next steps in regular reports",
        ],
      },
    ],
    process: [
      {
        title: "Align",
        description:
          "Agree on goals, business constraints, channel roles, and measurement.",
      },
      {
        title: "Instrument",
        description:
          "Set up the tracking and reporting needed to evaluate campaign outcomes.",
      },
      {
        title: "Optimize",
        description:
          "Run focused tests and use the findings to guide budget and conversion improvements.",
      },
    ],
    outcomes: [
      "Shared definitions for campaign success",
      "More useful visibility into spend and conversion quality",
      "A repeatable plan for testing and improvement",
    ],
    faqs: [
      {
        question: "How is performance marketing different from digital marketing?",
        answer:
          "Performance marketing puts particular emphasis on measurable actions and ongoing optimization. It can include multiple digital channels when they support the agreed goal.",
      },
      {
        question: "Which metrics do you report?",
        answer:
          "Metrics depend on the objective, but can include qualified enquiries, conversion rate, acquisition cost, and channel contribution—not only impressions or clicks.",
      },
      {
        question: "Can you work with our existing campaigns?",
        answer:
          "Yes. We can review existing campaign structure, tracking, and conversion paths before recommending what to retain, fix, or test.",
      },
    ],
  },
  "lead-generation": {
    title: "Lead Generation Services in Indore",
    eyebrow: "Conversion-focused pipelines",
    intro:
      "Create a clearer path from first interaction to qualified sales conversation. We combine campaign targeting, landing page experience, enquiry handling, and measurement to help build a more consistent lead pipeline.",
    focus:
      "Improve both the relevance of enquiries and the process for following up with them.",
    accent: "#F27D9B",
    secondary: "#FFB86B",
    background: "#1D101B",
    surface: "#2D1B28",
    backgroundPattern: "route",
    layout: "process-first",
    sections: [
      {
        title: "Reach audiences with a relevant reason to respond",
        description:
          "Lead generation starts with understanding who is a good fit and what they need to know before getting in touch. Campaigns and messages are planned around that audience and offer.",
        points: [
          "Define audience fit, service area, and qualification signals",
          "Choose suitable search, social, and referral campaign routes",
          "Match messages to the questions potential customers ask",
        ],
      },
      {
        title: "Make the enquiry experience simple",
        description:
          "A landing page or form should explain the offer, set expectations, and make it easy to take the next step. We review the route from the first click through submission and confirmation.",
        points: [
          "Clarify page messaging, form fields, and calls to action",
          "Offer suitable contact routes such as calls or WhatsApp",
          "Reduce avoidable friction on mobile and desktop",
        ],
      },
      {
        title: "Track quality beyond the form submission",
        description:
          "A lead is valuable when it can progress into a real conversation. We help teams agree on how enquiries are recorded and how feedback can inform campaign improvements.",
        points: [
          "Track enquiries from the channels and pages that generated them",
          "Define a practical lead-quality feedback loop",
          "Review follow-up speed and next-step completion where data allows",
        ],
      },
    ],
    process: [
      {
        title: "Qualify",
        description:
          "Define a good-fit lead, customer questions, service area, and response process.",
      },
      {
        title: "Connect",
        description:
          "Align campaigns, landing pages, forms, and contact routes around that definition.",
      },
      {
        title: "Improve",
        description:
          "Use enquiry and sales feedback to refine targeting and the conversion experience.",
      },
    ],
    outcomes: [
      "A simpler, more consistent enquiry journey",
      "Clearer insight into lead sources and relevance",
      "A feedback loop between marketing and sales follow-up",
    ],
    faqs: [
      {
        question: "Can you guarantee a fixed number of leads?",
        answer:
          "Lead volume depends on budget, competition, offer, and conversion rates. We focus on building a measurable system and improving lead relevance over time.",
      },
      {
        question: "Do you help with landing pages and forms?",
        answer:
          "Yes. The landing page, form, and contact flow are reviewed as part of the enquiry journey, with scope agreed before implementation.",
      },
      {
        question: "How do you improve lead quality?",
        answer:
          "We clarify fit criteria, review qualification signals, and use feedback from sales conversations to refine audiences, messaging, and follow-up.",
      },
    ],
  },
};
