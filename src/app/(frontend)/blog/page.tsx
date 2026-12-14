import type { Metadata } from "next";
import BlogExplorer from "@/components/sections/BlogExplorer";
import JsonLd from "@/components/ui/JsonLd";
import {
  getActiveBlogCategoryGroups,
  getPublishedBlogPosts,
} from "@/src/lib/blogPosts";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from "@/src/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  title: "Blog & Growth Insights",
  description:
    "Practical insights on SEO services in Indore, Google Ads budgets, Meta Ads creatives, conversion optimization, and digital marketing strategy from NextAd.",
  path: "/blog",
  keywords: [
    ...DEFAULT_SEO_KEYWORDS,
    "digital marketing blog India",
    "SEO tips Indore",
    "Google Ads strategy",
  ],
});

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
