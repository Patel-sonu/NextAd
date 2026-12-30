export interface PageSeoOverride {
  slug: string
  metaTitle: string
  metaDescription: string
}

export type PageSeoMap = Record<string, PageSeoOverride>

export interface DefaultSeoPageDefinition {
  path: string
  label: string
  group: 'Core Pages' | 'Service Pages'
  defaultTitle: string
  defaultDescription: string
}

export const DEFAULT_SEO_PAGES: DefaultSeoPageDefinition[] = [
  {
    path: '/',
    label: 'Home',
    group: 'Core Pages',
    defaultTitle: 'NextAd — Grow Beyond Limits',
    defaultDescription:
      'Digital marketing agency in Indore offering SEO, Google Ads, Meta Ads, social media, and lead generation built for measurable business growth.',
  },
  {
    path: '/about-us',
    label: 'About Us',
    group: 'Core Pages',
    defaultTitle: 'About NextAd — Digital Marketing Agency Indore',
    defaultDescription:
      'Learn about NextAd in Indore: our clear strategy, relevant creative, and accountable reporting approach. Meet our founder and explore how we work.',
  },
  {
    path: '/services',
    label: 'Services (Listing)',
    group: 'Core Pages',
    defaultTitle: 'All Services — Digital Marketing in Indore',
    defaultDescription:
      'Explore NextAd services in Indore: SEO, Google Ads management, Meta Ads, social media creative, performance marketing, and lead generation systems.',
  },
  {
    path: '/blog',
    label: 'Blog (Listing)',
    group: 'Core Pages',
    defaultTitle: 'Blog & Growth Insights',
    defaultDescription:
      'Practical insights on SEO services in Indore, Google Ads budgets, Meta Ads creatives, conversion optimization, and digital marketing strategy from NextAd.',
  },
  {
    path: '/portfolio',
    label: 'Portfolio (Listing)',
    group: 'Core Pages',
    defaultTitle: 'Portfolio & Case Studies',
    defaultDescription:
      'Explore NextAd digital marketing case studies, SEO ranking wins, Google Ads ROI improvements, Meta Ads creatives, and lead generation results.',
  },
  {
    path: '/contact-us',
    label: 'Contact Us',
    group: 'Core Pages',
    defaultTitle: 'Contact NextAd — Book a Free Strategy Call',
    defaultDescription:
      'Contact NextAd in Indore to discuss your business goals and request a free strategy call for SEO, Google Ads, Meta Ads, social media, and lead generation.',
  },
  {
    path: '/faq',
    label: 'FAQ',
    group: 'Core Pages',
    defaultTitle: 'Digital Marketing FAQs — Indore',
    defaultDescription:
      'Clear answers about NextAd SEO, Google Ads, Meta Ads, lead generation, creative content, and honest reporting in Indore. Read FAQs or book a call.',
  },
  {
    path: '/privacy-policy',
    label: 'Privacy Policy',
    group: 'Core Pages',
    defaultTitle: 'Privacy Policy',
    defaultDescription:
      "Read NextAd's Privacy Policy explaining how we collect, use, store, and protect personal and business information submitted on our website.",
  },
  {
    path: '/terms-and-conditions',
    label: 'Terms & Conditions',
    group: 'Core Pages',
    defaultTitle: 'Terms & Conditions',
    defaultDescription:
      'Terms & Conditions governing use of the NextAd website, enquiry forms, and digital marketing services.',
  },
  {
    path: '/services/seo-services-indore',
    label: 'SEO Services in Indore',
    group: 'Service Pages',
    defaultTitle: 'SEO Services in Indore',
    defaultDescription:
      'Improve website visibility with SEO services in Indore covering technical audits, on-page optimization, local SEO, content strategy, and Core Web Vitals.',
  },
  {
    path: '/services/google-ads-agency-indore',
    label: 'Google Ads Agency in Indore',
    group: 'Service Pages',
    defaultTitle: 'Google Ads Agency in Indore',
    defaultDescription:
      'NextAd manages Google Ads campaigns in Indore with keyword research, campaign architecture, conversion tracking, and transparent optimization.',
  },
  {
    path: '/services/meta-ads-agency-indore',
    label: 'Meta Ads Agency in Indore',
    group: 'Service Pages',
    defaultTitle: 'Meta Ads Agency in Indore',
    defaultDescription:
      'NextAd provides Meta Ads management in Indore with audience targeting, creative strategy, retargeting, conversion tracking, and performance reporting.',
  },
  {
    path: '/services/social-media-marketing-indore',
    label: 'Social Media Marketing Agency in Indore',
    group: 'Service Pages',
    defaultTitle: 'Social Media Marketing Agency in Indore',
    defaultDescription:
      'NextAd provides social media marketing in Indore including strategy, content calendars, Reels, creatives, community management, and performance reporting.',
  },
  {
    path: '/services/performance-marketing',
    label: 'Performance Marketing Agency in Indore',
    group: 'Service Pages',
    defaultTitle: 'Performance Marketing Agency in Indore',
    defaultDescription:
      'Improve paid marketing efficiency with performance marketing strategies covering campaign planning, conversion tracking, audience insights, and reporting.',
  },
  {
    path: '/services/lead-generation-services',
    label: 'Lead Generation Services in Indore',
    group: 'Service Pages',
    defaultTitle: 'Lead Generation Services in Indore',
    defaultDescription:
      'NextAd builds lead generation systems in Indore using paid campaigns, SEO, landing pages, WhatsApp inquiries, qualification, and conversion tracking.',
  },
]

const RESERVED_PREFIXES = ['/admin', '/api', '/_next']

export function normalizeSeoPath(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  let path = trimmed
  try {
    if (path.startsWith('http://') || path.startsWith('https://')) {
      path = new URL(path).pathname
    }
  } catch {
    // Keep raw string and normalize below
  }
  path = path.split(/[?#]/)[0].trim().toLowerCase()
  path = path.replace(/\s+/g, '-').replace(/[^a-z0-9/_-]/g, '')
  if (!path) return ''
  if (!path.startsWith('/')) path = `/${path}`
  path = path.replace(/\/{2,}/g, '/')
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1)
  return path
}

export function normalizeSeoSlug(raw: string): string {
  const normalized = normalizeSeoPath(raw)
  if (!normalized) return ''
  if (
    RESERVED_PREFIXES.some(
      (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
    )
  ) {
    return ''
  }
  return normalized.slice(0, 180)
}

export function parsePageSeoMap(raw: unknown): PageSeoMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const out: PageSeoMap = {}

  for (const [rawKey, rawValue] of Object.entries(raw as Record<string, unknown>)) {
    const path = normalizeSeoPath(rawKey)
    if (!path || !rawValue || typeof rawValue !== 'object') continue
    const entry = rawValue as Record<string, unknown>
    const slug =
      typeof entry.slug === 'string' ? normalizeSeoSlug(entry.slug) : ''
    const metaTitle =
      typeof entry.metaTitle === 'string'
        ? entry.metaTitle.trim().slice(0, 180)
        : ''
    const metaDescription =
      typeof entry.metaDescription === 'string'
        ? entry.metaDescription.trim().slice(0, 320)
        : ''

    if (slug || metaTitle || metaDescription) {
      out[path] = { slug, metaTitle, metaDescription }
    }
  }

  return out
}

export function resolvePageSeo(
  override: PageSeoOverride | undefined,
  fallback: { title: string; description: string; path?: string },
): {
  slug: string
  title: string
  description: string
  hasCustomSlug: boolean
  hasCustomTitle: boolean
} {
  const customSlug = override?.slug ? normalizeSeoSlug(override.slug) : ''
  const customTitle = override?.metaTitle?.trim() || ''
  const customDescription = override?.metaDescription?.trim() || ''

  return {
    slug: customSlug || fallback.path || '/',
    title: customTitle || fallback.title,
    description: customDescription || fallback.description,
    hasCustomSlug: Boolean(customSlug),
    hasCustomTitle: Boolean(customTitle),
  }
}
