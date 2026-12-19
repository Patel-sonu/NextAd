import { cache } from 'react'
import config from '@payload-config'
import { getPayload } from 'payload'
import { todayIsoDate } from '@/data/cmsBlog'
import {
  parseCMSService,
  resolveServiceIconKey,
  sortServicesByOrder,
  type CMSService,
  type FrontendServiceItem,
  type ServiceIconKey,
  type ServiceStatsResponse,
} from '@/data/cmsService'
import { services as defaultServices } from '@/data/services'

const DEFAULT_DELIVERABLES: Record<string, string[]> = {
  seo: [
    'Technical SEO audit and fixes',
    'Google Business Profile optimisation',
    'Local keyword and content plan',
    'Monthly ranking and traffic reports',
  ],
  'google-ads': [
    'Search campaign setup and structure',
    'Negative keyword management',
    'Call and form conversion tracking',
    'Weekly optimisation and reporting',
  ],
  'meta-ads': [
    'Instagram and Facebook campaign setup',
    'Structured audience testing',
    'Creative hooks and ad variations',
    'Retargeting for warm visitors',
  ],
  'creative-content': [
    'Short-form video reels',
    'Ad visuals and carousels',
    'Copy for offers, captions and CTAs',
    'Monthly content calendar',
  ],
  'performance-marketing': [
    'Funnel and conversion path analysis',
    'Cost-per-lead and ROI tracking',
    'Budget allocation across channels',
    'Plain-language performance dashboards',
  ],
  'lead-generation': [
    'Landing pages built to convert',
    'WhatsApp inquiry routing',
    'Lead qualification steps',
    'Follow-up tracking from inquiry to sale',
  ],
}

const DEFAULT_ICON_MAP: Record<string, ServiceIconKey> = {
  seo: 'search',
  'google-ads': 'target',
  'meta-ads': 'trending',
  'creative-content': 'share',
  'performance-marketing': 'chart',
  'lead-generation': 'users',
}

export const DEFAULT_FRONTEND_SERVICES: FrontendServiceItem[] =
  defaultServices.map((svc, idx) => ({
    id: svc.id,
    slug: svc.href.split('/').pop() || svc.id,
    title: svc.title,
    category: svc.category,
    description: svc.description,
    metricLabel: svc.metricLabel,
    metricValue: svc.metricValue,
    href: svc.href,
    iconKey: DEFAULT_ICON_MAP[svc.id] ?? 'sparkles',
    points: DEFAULT_DELIVERABLES[svc.id] ?? [],
    sortOrder: idx + 1,
  }))

function toIstDateKey(isoString?: string): string {
  if (!isoString) return ''
  const parsed = new Date(isoString)
  if (Number.isNaN(parsed.getTime())) return isoString.slice(0, 10)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
    parsed,
  )
}

export function computeServiceStats(
  services: CMSService[],
  targetDate = todayIsoDate(),
): ServiceStatsResponse {
  let publishedAll = 0
  let unpublishedAll = 0
  let deletedAll = 0
  let publishedToday = 0
  let unpublishedToday = 0

  for (const service of services) {
    if (service.deleted || service.status === 'deleted') {
      deletedAll += 1
      continue
    }

    if (service.status === 'published' && service.published) {
      publishedAll += 1
      const pubDateKey = service.publishedAt
        ? toIstDateKey(service.publishedAt)
        : toIstDateKey(service.createdAt)
      if (pubDateKey === targetDate) {
        publishedToday += 1
      }
    } else {
      unpublishedAll += 1
      const unpubDateKey =
        toIstDateKey(service.updatedAt) || toIstDateKey(service.createdAt)
      if (unpubDateKey === targetDate) {
        unpublishedToday += 1
      }
    }
  }

  return {
    today: {
      date: targetDate,
      published: publishedToday,
      unpublished: unpublishedToday,
    },
    allTime: {
      total: publishedAll + unpublishedAll + deletedAll,
      active: publishedAll,
      published: publishedAll,
      unpublished: unpublishedAll,
      deleted: deletedAll,
    },
  }
}

export async function getAllAdminServices(): Promise<CMSService[]> {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'services',
    sort: 'sortOrder',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  })

  return sortServicesByOrder(
    result.docs.map((doc) =>
      parseCMSService(doc as unknown as Record<string, unknown>),
    ),
  )
}

export const getPublishedFrontendServices = cache(
  async (): Promise<FrontendServiceItem[]> => {
    try {
      const payload = await getPayload({ config })
      const result = await payload.find({
        collection: 'services',
        where: {
          and: [
            { published: { equals: true } },
            { deleted: { not_equals: true } },
            { status: { not_equals: 'deleted' } },
            { status: { not_equals: 'unpublished' } },
          ],
        },
        sort: 'sortOrder',
        limit: 200,
        depth: 0,
        overrideAccess: true,
      })

      if (result.totalDocs === 0) {
        const allCheck = await payload.find({
          collection: 'services',
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })
        if (allCheck.totalDocs === 0) {
          return DEFAULT_FRONTEND_SERVICES
        }
        return []
      }

      const sorted = sortServicesByOrder(
        result.docs.map((doc) =>
          parseCMSService(doc as unknown as Record<string, unknown>),
        ),
      )

      return sorted.map((svc, idx) => {
        const firstSectionPoints =
          svc.sections.find((sec) => sec.points.some(Boolean))?.points.filter(Boolean) ??
          []
        const outcomes = svc.outcomes.filter(Boolean)
        const fallbackPoints = DEFAULT_DELIVERABLES[svc.slug] ?? []
        const points =
          outcomes.length > 0
            ? outcomes.slice(0, 4)
            : firstSectionPoints.length > 0
              ? firstSectionPoints.slice(0, 4)
              : fallbackPoints

        return {
          id: String(svc.id || svc.slug),
          slug: svc.slug,
          title: svc.title,
          category: svc.category || 'Digital Service',
          description: svc.description || svc.intro || svc.focus || '',
          metricLabel: svc.metricLabel || 'Service Focus',
          metricValue: svc.metricValue || svc.category || 'Measurable Growth',
          href: `/services/${svc.slug}`,
          iconKey: resolveServiceIconKey(svc.slug, svc.category),
          points,
          sortOrder: svc.sortOrder > 0 ? svc.sortOrder : idx + 1,
          updatedAt: svc.updatedAt || svc.publishedAt || undefined,
        }
      })
    } catch {
      return DEFAULT_FRONTEND_SERVICES
    }
  },
)

export const getPublishedServiceBySlug = cache(
  async (slug: string): Promise<CMSService | null> => {
    try {
      const payload = await getPayload({ config })
      const result = await payload.find({
        collection: 'services',
        where: {
          and: [
            { slug: { equals: slug } },
            { published: { equals: true } },
            { deleted: { not_equals: true } },
            { status: { not_equals: 'deleted' } },
            { status: { not_equals: 'unpublished' } },
          ],
        },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })

      const doc = result.docs[0]
      if (!doc) return null
      return parseCMSService(doc as unknown as Record<string, unknown>)
    } catch {
      return null
    }
  },
)

export async function getServiceStats(
  targetDate = todayIsoDate(),
): Promise<ServiceStatsResponse> {
  const services = await getAllAdminServices()
  return computeServiceStats(services, targetDate)
}
