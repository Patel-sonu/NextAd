import { revalidatePath, revalidateTag } from "next/cache";

function safeRevalidateTag(tag: string) {
  try {
    revalidateTag(tag, { expire: 0 });
  } catch {
    // Ignore when triggered outside a Next.js request lifecycle.
  }
}

function safeRevalidatePath(path: string, type?: "page" | "layout") {
  try {
    revalidatePath(path, type);
  } catch {
    // Ignore when triggered outside a Next.js request lifecycle.
  }
}

export function revalidateBlogRoutes(slug?: string) {
  safeRevalidateTag("blogs");
  safeRevalidatePath("/");
  safeRevalidatePath("/blog");
  safeRevalidatePath("/sitemap.xml");
  if (slug) {
    safeRevalidatePath(`/blog/${slug}`);
  }
}

export function revalidateServiceRoutes(slug?: string) {
  safeRevalidateTag("services");
  safeRevalidatePath("/", "layout");
  safeRevalidatePath("/");
  safeRevalidatePath("/services");
  safeRevalidatePath("/services", "layout");
  safeRevalidatePath("/sitemap.xml");
  if (slug) {
    safeRevalidatePath(`/services/${slug}`);
  }
}

export function revalidatePortfolioRoutes(slug?: string) {
  safeRevalidateTag("portfolio");
  safeRevalidatePath("/portfolio");
  safeRevalidatePath("/sitemap.xml");
  if (slug) {
    safeRevalidatePath(`/portfolio/${slug}`);
  }
}

export function revalidateHeroRoutes() {
  safeRevalidateTag("hero");
  safeRevalidatePath("/");
}

export function revalidateAboutUsRoutes() {
  safeRevalidateTag("about-us");
  safeRevalidatePath("/about-us");
  safeRevalidatePath("/sitemap.xml");
}

export function revalidateOwnerRoutes() {
  safeRevalidateTag("owner");
  safeRevalidatePath("/");
  safeRevalidatePath("/about-us");
}

export function revalidateContactFormRoutes() {
  safeRevalidateTag("contact-form");
  safeRevalidatePath("/", "layout");
  safeRevalidatePath("/");
  safeRevalidatePath("/contact-us");
  safeRevalidatePath("/faq");
  safeRevalidatePath("/privacy-policy");
  safeRevalidatePath("/terms-and-conditions");
}

export function revalidateAuthorRoutes(slug?: string) {
  safeRevalidateTag("authors");
  safeRevalidatePath("/blog");
  safeRevalidatePath("/sitemap.xml");
  if (slug) {
    safeRevalidatePath(`/author/${slug}`);
  }
}

export function revalidateSiteBrandingRoutes() {
  safeRevalidateTag("site-branding");
  safeRevalidatePath("/", "layout");
  safeRevalidatePath("/");
  safeRevalidatePath("/api/favicon");
}

export function revalidateFaqRoutes() {
  safeRevalidateTag("faq");
  safeRevalidatePath("/faq");
  safeRevalidatePath("/sitemap.xml");
}

export function revalidatePrivacyRoutes() {
  safeRevalidateTag("privacy-policy");
  safeRevalidatePath("/privacy-policy");
  safeRevalidatePath("/sitemap.xml");
}

export function revalidatePageSeoRoutes(paths?: string[]) {
  safeRevalidateTag("page-seo");
  const defaults = [
    "/",
    "/about-us",
    "/services",
    "/blog",
    "/portfolio",
    "/contact-us",
    "/faq",
    "/privacy-policy",
    "/terms-and-conditions",
    "/services/seo-services-indore",
    "/services/google-ads-agency-indore",
    "/services/meta-ads-agency-indore",
    "/services/social-media-marketing-indore",
    "/services/performance-marketing",
    "/services/lead-generation-services",
    "/sitemap.xml",
  ];
  const allPaths = new Set([...defaults, ...(paths ?? [])]);
  for (const path of allPaths) {
    safeRevalidatePath(path);
  }
}
