import type { MetadataRoute } from "next";
import { getPublicAuthorProfilesMap } from "@/src/lib/authors";
import { getPublishedBlogPosts } from "@/src/lib/blogPosts";
import { getPublishedPortfolioItems } from "@/src/lib/portfolio";
import { SITE_URL } from "@/src/lib/seo";
import { getPublishedFrontendServices } from "@/src/lib/services";

export const revalidate = 300;

const STATIC_ROUTES_LAST_MODIFIED = new Date("2026-12-01T00:00:00Z");

function toValidDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: STATIC_ROUTES_LAST_MODIFIED },
    { url: `${SITE_URL}/about-us`, lastModified: STATIC_ROUTES_LAST_MODIFIED },
    { url: `${SITE_URL}/services`, lastModified: STATIC_ROUTES_LAST_MODIFIED },
    { url: `${SITE_URL}/portfolio`, lastModified: STATIC_ROUTES_LAST_MODIFIED },
    { url: `${SITE_URL}/blog`, lastModified: STATIC_ROUTES_LAST_MODIFIED },
    { url: `${SITE_URL}/faq`, lastModified: STATIC_ROUTES_LAST_MODIFIED },
    { url: `${SITE_URL}/contact-us`, lastModified: STATIC_ROUTES_LAST_MODIFIED },
    { url: `${SITE_URL}/privacy-policy`, lastModified: STATIC_ROUTES_LAST_MODIFIED },
    { url: `${SITE_URL}/terms-and-conditions`, lastModified: STATIC_ROUTES_LAST_MODIFIED },
  ];

  const [posts, services, portfolio, authorsMap] = await Promise.all([
    getPublishedBlogPosts().catch(() => []),
    getPublishedFrontendServices().catch(() => []),
    getPublishedPortfolioItems().catch(() => []),
    getPublicAuthorProfilesMap().catch(() => new Map()),
  ]);

  const blogEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: toValidDate(post.updatedAt) ?? toValidDate(post.date),
  }));

  const serviceEntries: MetadataRoute.Sitemap = services.map((svc) => ({
    url: `${SITE_URL}${svc.href.startsWith("/") ? svc.href : `/services/${svc.slug}`}`,
    lastModified: toValidDate(svc.updatedAt) ?? STATIC_ROUTES_LAST_MODIFIED,
  }));

  const portfolioEntries: MetadataRoute.Sitemap = portfolio.map((item) => ({
    url: `${SITE_URL}/portfolio/${item.slug}`,
    lastModified:
      toValidDate(item.updatedAt) ?? toValidDate(item.completedDate),
  }));

  const authorEntries: MetadataRoute.Sitemap = Array.from(authorsMap.values())
    .filter((author) => Boolean(author.slug))
    .map((author) => ({
      url: `${SITE_URL}/author/${author.slug}`,
      lastModified: toValidDate(author.updatedAt),
    }));

  return [
    ...staticRoutes,
    ...serviceEntries,
    ...blogEntries,
    ...portfolioEntries,
    ...authorEntries,
  ];
}
