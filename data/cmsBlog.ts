import type {
  BlogAuthorProfile,
  BlogFAQ,
  BlogPost,
  BlogSection,
} from './posts'

export type CMSBlogStatus = 'published' | 'scheduled' | 'unpublished' | 'deleted'

const LEGACY_LOCAL_IMAGE_MAP: Record<string, string> = {
  '/images/blog-ads.jpg': '/images/blog-ads.webp',
  '/images/blog-seo.jpg': '/images/blog-seo.webp',
  '/images/blog-strategy.jpg': '/images/blog-strategy.webp',
  '/images/founder-portrait.jpg': '/images/founder-portrait.webp',
}

/** Maps legacy JPG local paths already persisted in CMS records to their WebP replacements. */
export function normalizeLegacyImagePath(src: string): string {
  return LEGACY_LOCAL_IMAGE_MAP[src] ?? src
}

export interface CMSBlogCategory {
  id: string | number
  name: string
  slug: string
  group: string
  status: 'active' | 'deleted'
  deleted: boolean
  deletedAt: string
}

export interface BlogCategoryGroupItem {
  group: string
  items: string[]
}

export interface CMSBlogSection {
  heading: string
  paragraphs: string[]
  bullets: string[]
}

export interface CMSBlogFAQ {
  question: string
  answer: string
}

export interface CMSBlogPost {
  id: string | number
  title: string
  slug: string
  excerpt: string
  content: string[]
  sections: CMSBlogSection[]
  keyTakeaway: string
  faqs: CMSBlogFAQ[]
  category: string
  categoryGroup: string
  subcategory: string
  date: string
  readTime: string
  image: string
  author: string
  authorUserId: string
  authorImage: string
  metaTitle: string
  metaDescription: string
  seoKeywords: string
  published: boolean
  status: CMSBlogStatus
  deleted: boolean
  deletedAt: string
  publishedAt: string
  scheduledAt: string
  createdAt?: string
  updatedAt?: string
}

export type CMSBlogPostInput = Omit<CMSBlogPost, 'id' | 'createdAt' | 'updatedAt'>

export interface BlogStatsResponse {
  today: {
    date: string
    published: number
    unpublished: number
  }
  allTime: {
    total: number
    published: number
    scheduled: number
    unpublished: number
    deleted: number
  }
}

export function makeBlogSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function todayIsoDate(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
    new Date(),
  )
}

export function isoToDatetimeLocalInput(isoString?: string): string {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function datetimeLocalInputToIso(value?: string): string {
  if (!value) return ''
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toISOString()
}

export function formatScheduledDateTime(isoString?: string): string {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return isoString
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(date)
}

export function isScheduledPostDue(
  post: { deleted?: boolean; status?: string; scheduledAt?: string },
  nowMs = Date.now(),
): boolean {
  if (post.deleted || post.status !== 'scheduled' || !post.scheduledAt) {
    return false
  }
  const targetMs = new Date(post.scheduledAt).getTime()
  return !Number.isNaN(targetMs) && targetMs <= nowMs
}

export function sortBlogsByLatest<
  T extends {
    date?: string
    publishedAt?: string
    createdAt?: string
    updatedAt?: string
  },
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const dateCompare = (b.date ?? '').localeCompare(a.date ?? '')
    if (dateCompare !== 0) return dateCompare
    const bTime = b.publishedAt || b.createdAt || b.updatedAt || ''
    const aTime = a.publishedAt || a.createdAt || a.updatedAt || ''
    return bTime.localeCompare(aTime)
  })
}

export function isDisplayableImage(src: string): boolean {
  return (
    src.startsWith('/') ||
    src.startsWith('data:image/') ||
    src.startsWith('https://') ||
    src.startsWith('http://')
  )
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

function parseSections(value: unknown): CMSBlogSection[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => {
    const row = typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : {}
    return {
      heading: asString(row.heading),
      paragraphs: asStringArray(row.paragraphs),
      bullets: asStringArray(row.bullets),
    }
  })
}

function parseFAQs(value: unknown): CMSBlogFAQ[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => {
    const row = typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : {}
    return {
      question: asString(row.question),
      answer: asString(row.answer),
    }
  })
}

export function parseCMSBlogCategory(value: Record<string, unknown>): CMSBlogCategory {
  const deleted = value.deleted === true || value.status === 'deleted'
  return {
    id: (value.id as string | number) ?? '',
    name: asString(value.name),
    slug: asString(value.slug),
    group: asString(value.group) || 'General',
    status: deleted ? 'deleted' : 'active',
    deleted,
    deletedAt: asString(value.deletedAt),
  }
}

export function groupActiveCategories(
  categories: CMSBlogCategory[],
): BlogCategoryGroupItem[] {
  const map = new Map<string, string[]>()
  for (const cat of categories) {
    if (cat.deleted || cat.status === 'deleted' || !cat.name.trim()) continue
    const groupName = cat.group.trim() || 'General'
    const existing = map.get(groupName) ?? []
    if (!existing.includes(cat.name)) {
      existing.push(cat.name)
    }
    map.set(groupName, existing)
  }
  return Array.from(map.entries()).map(([group, items]) => ({ group, items }))
}

export function parseCMSBlogPost(value: Record<string, unknown>): CMSBlogPost {
  const deleted = value.deleted === true || value.status === 'deleted'
  const rawStatus = asString(value.status)
  const scheduledAt = asString(value.scheduledAt)
  const isScheduled = !deleted && rawStatus === 'scheduled' && Boolean(scheduledAt)
  const published =
    !deleted &&
    !isScheduled &&
    (rawStatus ? rawStatus === 'published' : value.published !== false)
  const status: CMSBlogStatus = deleted
    ? 'deleted'
    : isScheduled
      ? 'scheduled'
      : published
        ? 'published'
        : 'unpublished'

  return {
    id: (value.id as string | number) ?? '',
    title: asString(value.title),
    slug: asString(value.slug),
    excerpt: asString(value.excerpt),
    content: asStringArray(value.content),
    sections: parseSections(value.sections),
    keyTakeaway: asString(value.keyTakeaway),
    faqs: parseFAQs(value.faqs),
    category: asString(value.category) || 'Marketing',
    categoryGroup: asString(value.categoryGroup) || 'Growth Strategy & Frameworks',
    subcategory: asString(value.subcategory) || 'Agency Selection Guides',
    date: asString(value.date) || todayIsoDate(),
    readTime: asString(value.readTime) || '5 min read',
    image: normalizeLegacyImagePath(asString(value.image)) || '/images/blog-strategy.webp',
    author: asString(value.author) || 'NextAd Team',
    authorUserId: asString(value.authorUserId),
    authorImage: normalizeLegacyImagePath(asString(value.authorImage)),
    metaTitle: asString(value.metaTitle),
    metaDescription: asString(value.metaDescription),
    seoKeywords: asString(value.seoKeywords),
    published,
    status,
    deleted,
    deletedAt: asString(value.deletedAt),
    publishedAt: asString(value.publishedAt),
    scheduledAt: isScheduled ? scheduledAt : '',
    createdAt: asString(value.createdAt),
    updatedAt: asString(value.updatedAt),
  }
}

export function toCMSBlogInput(post: BlogPost): CMSBlogPostInput {
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: [...post.content],
    sections: post.sections.map((section) => ({
      heading: section.heading,
      paragraphs: [...section.paragraphs],
      bullets: [...(section.bullets ?? [])],
    })),
    keyTakeaway: post.keyTakeaway ?? '',
    faqs: (post.faqs ?? []).map((faq) => ({ ...faq })),
    category: post.category,
    categoryGroup: post.categoryGroup,
    subcategory: post.subcategory,
    date: post.date,
    readTime: post.readTime,
    image: post.image,
    author: post.author,
    authorUserId: post.authorUserId ?? '',
    authorImage: post.authorImage ?? '',
    metaTitle: post.metaTitle ?? '',
    metaDescription: post.metaDescription ?? '',
    seoKeywords: post.seoKeywords ?? '',
    published: true,
    status: 'published',
    deleted: false,
    deletedAt: '',
    publishedAt: post.date ? `${post.date}T00:00:00.000Z` : new Date().toISOString(),
    scheduledAt: '',
  }
}

export function toFrontendBlogPost(
  post: CMSBlogPost,
  authorProfile?: BlogAuthorProfile,
): BlogPost {
  const sections: BlogSection[] = post.sections
    .filter((section) => section.heading.trim() || section.paragraphs.some(Boolean) || section.bullets.some(Boolean))
    .map((section) => ({
      heading: section.heading,
      paragraphs: section.paragraphs.filter(Boolean),
      bullets: section.bullets.filter(Boolean),
    }))

  const faqs: BlogFAQ[] = post.faqs.filter((faq) => faq.question.trim() || faq.answer.trim())

  return {
    id: String(post.id || post.slug),
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content.filter(Boolean),
    sections,
    keyTakeaway: post.keyTakeaway.trim() || undefined,
    faqs: faqs.length ? faqs : undefined,
    category: post.category,
    categoryGroup: post.categoryGroup,
    subcategory: post.subcategory,
    date: post.date,
    readTime: post.readTime,
    image: post.image,
    author: authorProfile?.name || post.author,
    authorUserId: post.authorUserId || undefined,
    authorImage: post.authorImage || authorProfile?.avatar || undefined,
    authorProfile,
    metaTitle: post.metaTitle.trim() || undefined,
    metaDescription: post.metaDescription.trim() || undefined,
    seoKeywords: post.seoKeywords.trim() || undefined,
    updatedAt: post.updatedAt || post.publishedAt || undefined,
  }
}
