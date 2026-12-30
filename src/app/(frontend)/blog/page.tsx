import type { Metadata } from "next";
import BlogExplorer from "@/components/sections/BlogExplorer";
import JsonLd from "@/components/ui/JsonLd";
import {
  getActiveBlogCategoryGroups,
  getPublishedBlogPosts,
} from "@/src/lib/blogPosts";
import { resolvePageSeo } from "@/data/pageSeo";
import { getPageSeo } from "@/src/lib/pageSeo";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from "@/src/lib/seo";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const seoOverride = await getPageSeo("/blog");
  const resolved = resolvePageSeo(seoOverride, {
    path: "/blog",
    title: "Blog & Growth Insights",
    description:
      "Practical insights on SEO services in Indore, Google Ads budgets, Meta Ads creatives, conversion optimization, and digital marketing strategy from NextAd.",
  });

  return buildPageMetadata({
    title: resolved.title,
    description: resolved.description,
    path: resolved.slug,
    absoluteTitle: resolved.hasCustomTitle,
    keywords: [
      ...DEFAULT_SEO_KEYWORDS,
      "digital marketing blog India",
      "SEO tips Indore",
      "Google Ads strategy",
    ],
  });
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams?: Promise<{ category?: string }>;
}) {
  const [resolvedParams, posts, categoryGroups] = await Promise.all([
    searchParams ? searchParams : Promise.resolve(undefined),
    getPublishedBlogPosts(),
    getActiveBlogCategoryGroups(),
  ]);

  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <BlogExplorer
        posts={posts}
        categoryGroups={categoryGroups}
        initialCategory={resolvedParams?.category}
      />
    </>
  );
}
