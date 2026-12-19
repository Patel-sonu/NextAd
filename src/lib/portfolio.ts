import { cache } from 'react'
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { todayIsoDate } from '@/data/cmsBlog'
import {
  parseCMSPortfolioItem,
  sortPortfolioByLatest,
  toCMSPortfolioInput,
  toFrontendPortfolioItem,
  type CMSPortfolioItem,
  type PortfolioStatsResponse,
} from '@/data/cmsPortfolio'
import { defaultPortfolioItems, type PortfolioItem } from '@/data/portfolio'

let portfolioSeedChecked = false

async function ensureDefaultPortfolioSeeded(payload: Payload): Promise<void> {
  if (portfolioSeedChecked) return
  try {
    const existing = await payload.find({
      collection: 'portfolio',
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (existing.totalDocs > 0) {
      portfolioSeedChecked = true
      return
    }

    const siteState = await payload.findGlobal({
      slug: 'site-state',
      depth: 0,
      overrideAccess: true,
    })

    if (siteState?.defaultPortfolioSeeded) {
      portfolioSeedChecked = true
      return
    }

    for (const item of defaultPortfolioItems) {
      const data = toCMSPortfolioInput(item)
      await payload.create({
        collection: 'portfolio',
        data: data as unknown as Record<string, unknown>,
        overrideAccess: true,
      })
    }

    await payload.updateGlobal({
      slug: 'site-state',
      data: { defaultPortfolioSeeded: true },
      overrideAccess: true,
    })
    portfolioSeedChecked = true
  } catch {
    // Allow fallback when DB tables aren't initialized yet.
  }
}

export const getPublishedPortfolioItems = cache(
  async (): Promise<PortfolioItem[]> => {
    try {
      const payload = await getPayload({ config })
      await ensureDefaultPortfolioSeeded(payload)

      const result = await payload.find({
        collection: 'portfolio',
        where: {
          and: [
            { published: { equals: true } },
            { deleted: { not_equals: true } },
            { status: { not_equals: 'deleted' } },
            { status: { not_equals: 'unpublished' } },
          ],
        },
        sort: '-completedDate',
        limit: 200,
        depth: 0,
        overrideAccess: true,
      })

      if (result.totalDocs === 0) {
        const siteState = await payload
          .findGlobal({ slug: 'site-state', depth: 0, overrideAccess: true })
          .catch(() => null)
        if (siteState?.defaultPortfolioSeeded) {
          return []
        }
        return defaultPortfolioItems
      }

      const parsed = sortPortfolioByLatest(
        result.docs.map((doc) =>
          parseCMSPortfolioItem(doc as unknown as Record<string, unknown>),
        ),
      )
      return parsed.map(toFrontendPortfolioItem)
    } catch {
      return defaultPortfolioItems
    }
  },
)

export const getPublishedPortfolioBySlug = cache(
  async (slug: string): Promise<PortfolioItem | null> => {
    try {
      const payload = await getPayload({ config })
      await ensureDefaultPortfolioSeeded(payload)

      const result = await payload.find({
        collection: 'portfolio',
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

      return toFrontendPortfolioItem(
        parseCMSPortfolioItem(doc as unknown as Record<string, unknown>),
      )
    } catch {
      return defaultPortfolioItems.find((item) => item.slug === slug) ?? null
    }
  },
)

export async function getAllAdminPortfolioItems(): Promise<CMSPortfolioItem[]> {
  const payload = await getPayload({ config })
  await ensureDefaultPortfolioSeeded(payload)

  const result = await payload.find({
    collection: 'portfolio',
    sort: '-completedDate',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  })

  return sortPortfolioByLatest(
    result.docs.map((doc) =>
      parseCMSPortfolioItem(doc as unknown as Record<string, unknown>),
    ),
  )
}

function toIstDateKey(isoString?: string): string {
  if (!isoString) return ''
  const parsed = new Date(isoString)
  if (Number.isNaN(parsed.getTime())) return isoString.slice(0, 10)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
    parsed,
  )
}

export function computePortfolioStats(
  items: CMSPortfolioItem[],
  targetDate = todayIsoDate(),
): PortfolioStatsResponse {
  let publishedAll = 0
  let unpublishedAll = 0
  let deletedAll = 0
  let publishedToday = 0
  let unpublishedToday = 0

  for (const item of items) {
    if (item.deleted || item.status === 'deleted') {
      deletedAll += 1
      continue
    }

    if (item.status === 'published' && item.published) {
      publishedAll += 1
      const pubDateKey = item.publishedAt
        ? toIstDateKey(item.publishedAt)
        : toIstDateKey(item.createdAt) || item.completedDate.slice(0, 10)
      if (pubDateKey === targetDate) {
        publishedToday += 1
      }
    } else {
      unpublishedAll += 1
      const unpubDateKey =
        toIstDateKey(item.updatedAt) ||
        toIstDateKey(item.createdAt) ||
        item.completedDate.slice(0, 10)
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

export async function getPortfolioStats(
  targetDate = todayIsoDate(),
): Promise<PortfolioStatsResponse> {
  const items = await getAllAdminPortfolioItems()
  return computePortfolioStats(items, targetDate)
}
