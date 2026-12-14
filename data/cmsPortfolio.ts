import { normalizeLegacyImagePath } from './cmsBlog'
import type {
  PortfolioItem,
  PortfolioResultMetric,
  PortfolioSection,
} from './portfolio'

export type CMSPortfolioStatus = 'published' | 'unpublished' | 'deleted'

export interface CMSPortfolioItem {
  id: string | number
  title: string
  slug: string
  client: string
  category: string
  industry: string
  metricLabel: string
  metricValue: string
  summary: string
  image: string
  gallery: string[]
  challenge: string
  solution: string
  deliverables: string[]
  results: PortfolioResultMetric[]
  sections: PortfolioSection[]
  testimonialQuote: string
  testimonialAuthor: string
  liveUrl: string
  completedDate: string
  featured: boolean
  published: boolean
  status: CMSPortfolioStatus
  deleted: boolean
  deletedAt: string
  publishedAt: string
  createdAt?: string
  updatedAt?: string
}

export type CMSPortfolioInput = Omit<
  CMSPortfolioItem,
  'id' | 'createdAt' | 'updatedAt'
>

export interface PortfolioStatsResponse {
  today: {
    date: string
    published: number
    unpublished: number
  }
  allTime: {
    total: number
    active: number
    published: number
    unpublished: number
    deleted: number
  }
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

function parseResults(value: unknown): PortfolioResultMetric[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => {
    const row =
      typeof item === 'object' && item !== null
        ? (item as Record<string, unknown>)
        : {}
    return {
      label: asString(row.label),
      value: asString(row.value),
    }
  })
}

function parseSections(value: unknown): PortfolioSection[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => {
    const row =
      typeof item === 'object' && item !== null
        ? (item as Record<string, unknown>)
        : {}
    return {
      heading: asString(row.heading),
      paragraphs: asStringArray(row.paragraphs),
      bullets: asStringArray(row.bullets),
    }
  })
}

export function sortPortfolioByLatest<
  T extends {
    completedDate?: string
    publishedAt?: string
    createdAt?: string
    updatedAt?: string
  },
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const dateCompare = (b.completedDate ?? '').localeCompare(
      a.completedDate ?? '',
    )
    if (dateCompare !== 0) return dateCompare
    const bTime = b.publishedAt || b.createdAt || b.updatedAt || ''
    const aTime = a.publishedAt || a.createdAt || a.updatedAt || ''
    return bTime.localeCompare(aTime)
  })
}

export function parseCMSPortfolioItem(
  value: Record<string, unknown>,
): CMSPortfolioItem {
  const deleted = value.deleted === true || value.status === 'deleted'
  const rawStatus = asString(value.status)
  const published =
    !deleted && (rawStatus ? rawStatus === 'published' : value.published !== false)
  const status: CMSPortfolioStatus = deleted
    ? 'deleted'
    : published
      ? 'published'
      : 'unpublished'

  return {
    id: (value.id as string | number) ?? '',
    title: asString(value.title),
    slug: asString(value.slug),
    client: asString(value.client),
    category: asString(value.category) || 'Digital Marketing',
    industry: asString(value.industry) || 'Business Growth',
    metricLabel: asString(value.metricLabel) || 'Key Outcome',
    metricValue: asString(value.metricValue),
    summary: asString(value.summary),
    image:
      normalizeLegacyImagePath(asString(value.image)) ||
      '/images/blog-strategy.webp',
    gallery: asStringArray(value.gallery).map(normalizeLegacyImagePath),
    challenge: asString(value.challenge),
    solution: asString(value.solution),
    deliverables: asStringArray(value.deliverables),
    results: parseResults(value.results),
    sections: parseSections(value.sections),
    testimonialQuote: asString(value.testimonialQuote),
    testimonialAuthor: asString(value.testimonialAuthor),
    liveUrl: asString(value.liveUrl),
    completedDate:
      asString(value.completedDate) || new Date().toISOString().slice(0, 10),
    featured: value.featured === true,
    published,
    status,
    deleted,
    deletedAt: asString(value.deletedAt),
    publishedAt: asString(value.publishedAt),
    createdAt: asString(value.createdAt),
    updatedAt: asString(value.updatedAt),
  }
}

export function toCMSPortfolioInput(item: PortfolioItem): CMSPortfolioInput {
  return {
    title: item.title,
    slug: item.slug,
    client: item.client,
    category: item.category,
    industry: item.industry,
    metricLabel: item.metricLabel,
    metricValue: item.metricValue,
    summary: item.summary,
    image: item.image,
    gallery: [...item.gallery],
    challenge: item.challenge,
    solution: item.solution,
    deliverables: [...item.deliverables],
    results: item.results.map((r) => ({ ...r })),
    sections: item.sections.map((s) => ({
      heading: s.heading,
      paragraphs: [...s.paragraphs],
      bullets: [...s.bullets],
    })),
    testimonialQuote: item.testimonialQuote ?? '',
    testimonialAuthor: item.testimonialAuthor ?? '',
    liveUrl: item.liveUrl ?? '',
    completedDate: item.completedDate,
    featured: item.featured === true,
    published: true,
    status: 'published',
    deleted: false,
    deletedAt: '',
    publishedAt: item.completedDate
      ? `${item.completedDate}T00:00:00.000Z`
      : new Date().toISOString(),
  }
}

export function toFrontendPortfolioItem(item: CMSPortfolioItem): PortfolioItem {
  return {
    id: String(item.id || item.slug),
    title: item.title,
    slug: item.slug,
    client: item.client,
    category: item.category,
    industry: item.industry,
    metricLabel: item.metricLabel,
    metricValue: item.metricValue,
    summary: item.summary,
    image: item.image,
    gallery: item.gallery.filter(Boolean),
    challenge: item.challenge,
    solution: item.solution,
    deliverables: item.deliverables.filter(Boolean),
    results: item.results.filter((r) => r.label.trim() || r.value.trim()),
    sections: item.sections
      .filter(
        (s) =>
          s.heading.trim() || s.paragraphs.some(Boolean) || s.bullets.some(Boolean),
      )
      .map((s) => ({
        heading: s.heading,
        paragraphs: s.paragraphs.filter(Boolean),
        bullets: s.bullets.filter(Boolean),
      })),
    testimonialQuote: item.testimonialQuote.trim() || undefined,
    testimonialAuthor: item.testimonialAuthor.trim() || undefined,
    liveUrl: item.liveUrl.trim() || undefined,
    completedDate: item.completedDate,
    featured: item.featured,
    updatedAt: item.updatedAt || item.publishedAt || undefined,
  }
}
