import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CMSBlogPostPage from "@/components/sections/CMSBlogPostPage";
import JsonLd from "@/components/ui/JsonLd";
import {
  getActiveBlogCategoryGroups,
  getPublishedBlogPostBySlug,
  getPublishedBlogPosts,
} from "@/src/lib/blogPosts";
import {
  BRAND_NAME,
  BRAND_OG_IMAGE,
  BRAND_PNG_LOGO,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
  ORGANIZATION_ID,
  parseSeoKeywords,
  SITE_URL,
  stripBrandSuffix,
  toAbsoluteUrl,
} from "@/src/lib/seo";

export const revalidate = 300;

export async function generateStaticParams() {
  try {
    const posts = await getPublishedBlogPosts();
    return posts.filter((p) => Boolean(p.slug)).map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) return { title: "Post Not Found" };

  const rawTitle = post.metaTitle || post.title;
  const cleanTitle = stripBrandSuffix(rawTitle);
  const fullSocialTitle = `${cleanTitle} | ${BRAND_NAME}`;
  const metaDescription = post.metaDescription || post.excerpt;
  const keywords = parseSeoKeywords(post.seoKeywords, [
    post.category,
    post.subcategory,
    post.categoryGroup,
    ...DEFAULT_SEO_KEYWORDS,
  ]);
  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
  const ogImage = post.image
    ? toAbsoluteUrl(post.image)
    : `${SITE_URL}${BRAND_OG_IMAGE}`;

  return {
    title: cleanTitle,
    description: metaDescription,
    keywords,
    authors: [
      {
        name: post.author || "NextAd Team",
        url: post.authorProfile?.slug
          ? `${SITE_URL}/author/${post.authorProfile.slug}`
          : undefined,
      },
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullSocialTitle,
      description: metaDescription,
      url: canonicalUrl,
      siteName: BRAND_NAME,
      type: "article",
      publishedTime: post.date || undefined,
      modifiedTime: post.updatedAt || post.date || undefined,
      authors: [post.author || "NextAd Team"],
      tags: keywords,
      images: [{ url: ogImage, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullSocialTitle,
      description: metaDescription,
      images: [ogImage],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const [post, allPosts, categoryGroups] = await Promise.all([
    getPublishedBlogPostBySlug(slug),
    getPublishedBlogPosts(),
    getActiveBlogCategoryGroups(),
  ]);

  if (!post) {
    notFound();
  }

  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) =>
      a.categoryGroup === post.categoryGroup &&
      b.categoryGroup !== post.categoryGroup
        ? -1
        : 0,
    )
    .slice(0, 3);

  const keywords = parseSeoKeywords(post.seoKeywords, [
    post.category,
    post.subcategory,
    ...DEFAULT_SEO_KEYWORDS,
  ]);
  const path = `/blog/${post.slug}`;
  const authorUrl = post.authorProfile?.slug
    ? `${SITE_URL}/author/${post.authorProfile.slug}`
    : `${SITE_URL}/about-us`;

  const articleJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: stripBrandSuffix(post.metaTitle || post.title),
    description: post.metaDescription || post.excerpt,
    keywords: keywords.join(", "),
    datePublished: post.date || undefined,
    dateModified: post.updatedAt || post.date || undefined,
    mainEntityOfPage: `${SITE_URL}${path}`,
    author: {
      "@type": "Person",
      name: post.author || "NextAd Team",
      url: authorUrl,
    },
    publisher: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: BRAND_NAME,
      logo: {
        "@type": "ImageObject",
        url: BRAND_PNG_LOGO,
      },
    },
    image: post.image
      ? toAbsoluteUrl(post.image)
      : `${SITE_URL}${BRAND_OG_IMAGE}`,
  };

  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path },
  ]);

  return (
    <>
      <JsonLd data={[articleJsonLd, breadcrumbJsonLd]} />
      <CMSBlogPostPage
        post={post}
        relatedPosts={relatedPosts}
        categoryGroups={categoryGroups}
      />
    </>
  );
}
