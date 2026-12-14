export type CMSServiceStatus = 'published' | 'unpublished' | 'deleted'

export interface CMSServiceSection {
  title: string
  description: string
  points: string[]
}

export interface CMSServiceStep {
  title: string
  description: string
}

export interface CMSServiceFAQ {
  question: string
  answer: string
}

export type ServiceIconKey =
  | 'search'
  | 'target'
  | 'trending'
  | 'share'
  | 'chart'
  | 'users'
  | 'sparkles'

export interface FrontendServiceItem {
  id: string
  slug: string
  title: string
  category: string
  description: string
  metricLabel: string
  metricValue: string
  href: string
  iconKey: ServiceIconKey
  points: string[]
  sortOrder: number
  updatedAt?: string
}

export interface CMSService {
  id: string | number
  title: string
  slug: string
  category: string
  description: string
  metricLabel: string
  metricValue: string
  eyebrow: string
  intro: string
  focus: string
  accent: string
  secondary: string
  background: string
  surface: string
  sections: CMSServiceSection[]
  process: CMSServiceStep[]
  outcomes: string[]
  faqs: CMSServiceFAQ[]
  sortOrder: number
  published: boolean
  status?: CMSServiceStatus
  deleted?: boolean
  deletedAt?: string
  publishedAt?: string
  createdAt?: string
  updatedAt?: string
}

export type CMSServiceInput = Omit<CMSService, 'id' | 'createdAt' | 'updatedAt'>

export interface ServiceStatsResponse {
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

function asText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

export function parseCMSService(value: Record<string, unknown>): CMSService {
  const deleted = value.deleted === true || value.status === 'deleted'
  const rawStatus = asText(value.status)
  const published =
    !deleted && (rawStatus ? rawStatus === 'published' : value.published !== false)
  const status: CMSServiceStatus = deleted
    ? 'deleted'
    : published
      ? 'published'
      : 'unpublished'

  return {
    id: (value.id as string | number) ?? '',
    title: asText(value.title),
    slug: asText(value.slug),
    category: asText(value.category),
    description: asText(value.description),
    metricLabel: asText(value.metricLabel),
    metricValue: asText(value.metricValue),
    eyebrow: asText(value.eyebrow),
    intro: asText(value.intro),
    focus: asText(value.focus),
    accent: asText(value.accent) || '#48A9FF',
    secondary: asText(value.secondary) || '#8FE8FF',
    background: asText(value.background) || '#071725',
    surface: asText(value.surface) || '#10283A',
    sections: Array.isArray(value.sections)
      ? (value.sections as CMSServiceSection[])
      : [],
    process: Array.isArray(value.process)
      ? (value.process as CMSServiceStep[])
      : [],
    outcomes: Array.isArray(value.outcomes) ? (value.outcomes as string[]) : [],
    faqs: Array.isArray(value.faqs) ? (value.faqs as CMSServiceFAQ[]) : [],
    sortOrder:
      typeof value.sortOrder === 'number' && Number.isFinite(value.sortOrder)
        ? value.sortOrder
        : 0,
    published,
    status,
    deleted,
    deletedAt: asText(value.deletedAt),
    publishedAt: asText(value.publishedAt),
    createdAt: asText(value.createdAt),
    updatedAt: asText(value.updatedAt),
  }
}

export function sortServicesByOrder<
  T extends {
    sortOrder?: number
    createdAt?: string
    updatedAt?: string
  },
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const aOrder =
      typeof a.sortOrder === 'number' && a.sortOrder > 0
        ? a.sortOrder
        : Number.MAX_SAFE_INTEGER
    const bOrder =
      typeof b.sortOrder === 'number' && b.sortOrder > 0
        ? b.sortOrder
        : Number.MAX_SAFE_INTEGER
    if (aOrder !== bOrder) return aOrder - bOrder
    const aTime = a.createdAt || a.updatedAt || ''
    const bTime = b.createdAt || b.updatedAt || ''
    return aTime.localeCompare(bTime)
  })
}

export function resolveServiceIconKey(slug: string, category = ''): ServiceIconKey {
  const hay = `${slug} ${category}`.toLowerCase()
  if (hay.includes('seo') || hay.includes('search')) return 'search'
  if (hay.includes('google') || hay.includes('ppc') || hay.includes('ads')) {
    return hay.includes('meta') ? 'trending' : 'target'
  }
  if (hay.includes('meta') || hay.includes('social') && !hay.includes('creative')) {
    return 'trending'
  }
  if (hay.includes('creative') || hay.includes('reel') || hay.includes('content') || hay.includes('video')) {
    return 'share'
  }
  if (hay.includes('performance') || hay.includes('cro') || hay.includes('analytics')) {
    return 'chart'
  }
  if (hay.includes('lead') || hay.includes('pipeline')) return 'users'
  return 'sparkles'
}
