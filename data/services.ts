import {
  LineChart,
  Search,
  Share2,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface Service {
  id: string;
  title: string;
  category: string;
  description: string;
  metricLabel: string;
  metricValue: string;
  href: string;
  icon: LucideIcon;
}

export const services: Service[] = [
  {
    id: "seo",
    title: "SEO & Local Search",
    category: "Search Visibility",
    description:
      "Your next customer is searching. Will they find you? We optimize technical foundations, build content that answers search intent, and strengthen local search presence for Indore and target markets.",
    metricLabel: "Search Focus",
    metricValue: "Sustainable Organic Reach",
    href: "/services/seo-services-indore",
    icon: Search,
  },
  {
    id: "google-ads",
    title: "Google Ads Management",
    category: "High-Intent Search",
    description:
      "Connect with high-intent searchers at the exact moment they need your service. We sculpt negative keywords, structure tightly themed ad groups, and report qualified leads—not just clicks.",
    metricLabel: "Campaign Focus",
    metricValue: "Qualified Leads & Lower CPA",
    href: "/services/google-ads-agency-indore",
    icon: Target,
  },
  {
    id: "meta-ads",
    title: "Meta Ads (Instagram & FB)",
    category: "Relevant Creative",
    description:
      "Stop boosting randomly. Start marketing with a plan. We combine thumb-stopping creative hooks, structured audience testing, and clear calls-to-action that turn social attention into real inquiries.",
    metricLabel: "Creative Focus",
    metricValue: "Predictable Paid Acquisition",
    href: "/services/meta-ads-agency-indore",
    icon: TrendingUp,
  },
  {
    id: "creative-content",
    title: "Creative Content & Reels",
    category: "Creativity with Purpose",
    description:
      "Every creative choice should support a business objective. We produce short-form video reels, high-converting ad visuals, and clear copy that explain your offer and prompt decisive customer action.",
    metricLabel: "Content Focus",
    metricValue: "Audience Trust & Engagement",
    href: "/services/social-media-marketing-indore",
    icon: Share2,
  },
  {
    id: "performance-marketing",
    title: "Performance Marketing",
    category: "Accountable Execution",
    description:
      "Good service. Low visibility? Let's fix the gap. We distinguish activity from true business outcomes, analyzing conversion paths and unit economics so every rupee spent is accountable.",
    metricLabel: "Reporting Focus",
    metricValue: "Transparent Growth Metrics",
    href: "/services/performance-marketing",
    icon: LineChart,
  },
  {
    id: "lead-generation",
    title: "Lead Generation & Pipelines",
    category: "Conversion Systems",
    description:
      "Turn online traffic into qualified sales opportunities. We design friction-free landing pages, direct WhatsApp inquiry routes, and qualification steps tailored for ambitious growth-minded businesses.",
    metricLabel: "Pipeline Focus",
    metricValue: "Consistent Inquiry Pipeline",
    href: "/services/lead-generation-services",
    icon: Users,
  },
];
