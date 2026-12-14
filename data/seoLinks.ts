import { posts as defaultPosts, type BlogPost } from "@/data/posts";
import { services as defaultServices } from "@/data/services";

export interface InternalServiceLink {
  id: string;
  title: string;
  anchorText: string;
  description: string;
  href: string;
}

const SERVICE_ANCHORS: Record<string, string> = {
  seo: "SEO Services in Indore",
  "seo-services-indore": "SEO Services in Indore",
  "google-ads": "Google Ads Agency in Indore",
  "google-ads-agency-indore": "Google Ads Agency in Indore",
  "meta-ads": "Meta Ads Agency in Indore",
  "meta-ads-agency-indore": "Meta Ads Agency in Indore",
  "creative-content": "Social Media Marketing in Indore",
  "social-media-marketing-indore": "Social Media Marketing in Indore",
  "performance-marketing": "Performance Marketing in Indore",
  "lead-generation": "Lead Generation Services in Indore",
  "lead-generation-services": "Lead Generation Services in Indore",
};

const RELATED_SERVICE_MAP: Record<string, string[]> = {
  seo: ["google-ads", "performance-marketing", "lead-generation"],
  "seo-services-indore": ["google-ads", "performance-marketing", "lead-generation"],
  "google-ads": ["seo", "lead-generation", "performance-marketing"],
  "google-ads-agency-indore": ["seo", "lead-generation", "performance-marketing"],
  "meta-ads": ["creative-content", "lead-generation", "performance-marketing"],
  "meta-ads-agency-indore": ["creative-content", "lead-generation", "performance-marketing"],
  "creative-content": ["meta-ads", "seo", "lead-generation"],
  "social-media-marketing-indore": ["meta-ads", "seo", "lead-generation"],
  "performance-marketing": ["google-ads", "meta-ads", "lead-generation"],
  "lead-generation": ["google-ads", "meta-ads", "seo"],
  "lead-generation-services": ["google-ads", "meta-ads", "seo"],
};

const SERVICE_MATCH_TERMS: Record<string, string[]> = {
  seo: ["seo", "search", "organic", "ranking", "local"],
  "seo-services-indore": ["seo", "search", "organic", "ranking", "local"],
  "google-ads": ["google ads", "ppc", "budget", "cpa", "search"],
  "google-ads-agency-indore": ["google ads", "ppc", "budget", "cpa", "search"],
  "meta-ads": ["meta", "facebook", "instagram", "creative", "social"],
  "meta-ads-agency-indore": ["meta", "facebook", "instagram", "creative", "social"],
  "creative-content": ["social", "creative", "reels", "content", "meta"],
  "social-media-marketing-indore": ["social", "creative", "reels", "content", "meta"],
  "performance-marketing": ["performance", "marketing", "cpa", "agency", "growth"],
  "lead-generation": ["lead", "agency", "conversion", "growth", "ads"],
  "lead-generation-services": ["lead", "agency", "conversion", "growth", "ads"],
};

export function getRelatedServicesForService(
  currentKey: string,
  limit = 3,
): InternalServiceLink[] {
  const normalized = currentKey.toLowerCase();
  const preferredIds = RELATED_SERVICE_MAP[normalized];
  const baseServices = preferredIds
    ? preferredIds
        .map((id) => defaultServices.find((svc) => svc.id === id))
        .filter((svc): svc is (typeof defaultServices)[number] => Boolean(svc))
    : defaultServices.filter(
        (svc) => svc.id !== normalized && !svc.href.endsWith(`/${normalized}`),
      );

  return baseServices.slice(0, limit).map((svc) => ({
    id: svc.id,
    title: svc.title,
    anchorText: SERVICE_ANCHORS[svc.id] || svc.title,
    description: svc.description,
    href: svc.href,
  }));
}

export function getRelatedPostsForService(
  serviceKey: string,
  availablePosts: BlogPost[] = defaultPosts,
  limit = 2,
): BlogPost[] {
  const normalized = serviceKey.toLowerCase();
  const terms = SERVICE_MATCH_TERMS[normalized] ?? [
    normalized.replace(/-/g, " "),
  ];

  const scored = availablePosts.map((post) => {
    const haystack = [
      post.title,
      post.category,
      post.categoryGroup,
      post.subcategory,
      post.excerpt,
      post.seoKeywords ?? "",
    ]
      .join(" ")
      .toLowerCase();

    const score = terms.reduce(
      (sum, term) => (haystack.includes(term) ? sum + 1 : sum),
      0,
    );
    return { post, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((entry) => entry.post);
}

export function getRelatedServicesForPost(
  post: BlogPost,
  limit = 3,
): InternalServiceLink[] {
  const text = [
    post.categoryGroup,
    post.category,
    post.subcategory,
    post.title,
    post.seoKeywords ?? "",
  ]
    .join(" ")
    .toLowerCase();

  const ids: string[] = [];
  if (text.includes("seo") || text.includes("search")) ids.push("seo");
  if (text.includes("google") || text.includes("ppc") || text.includes("budget"))
    ids.push("google-ads");
  if (text.includes("meta") || text.includes("social") || text.includes("reel"))
    ids.push("meta-ads", "creative-content");
  if (text.includes("lead") || text.includes("conversion"))
    ids.push("lead-generation");
  if (text.includes("performance") || text.includes("agency") || text.includes("growth"))
    ids.push("performance-marketing");

  for (const svc of defaultServices) {
    if (!ids.includes(svc.id)) ids.push(svc.id);
  }

  return Array.from(new Set(ids))
    .slice(0, limit)
    .map((id) => defaultServices.find((svc) => svc.id === id))
    .filter((svc): svc is (typeof defaultServices)[number] => Boolean(svc))
    .map((svc) => ({
      id: svc.id,
      title: svc.title,
      anchorText: SERVICE_ANCHORS[svc.id] || svc.title,
      description: svc.description,
      href: svc.href,
    }));
}
