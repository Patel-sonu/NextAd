import { cache } from 'react'
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import {
  groupActiveCategories,
  isScheduledPostDue,
  makeBlogSlug,
  parseCMSBlogCategory,
  parseCMSBlogPost,
  sortBlogsByLatest,
  todayIsoDate,
  toCMSBlogInput,
  toFrontendBlogPost,
  type BlogCategoryGroupItem,
  type BlogStatsResponse,
  type CMSBlogCategory,
  type CMSBlogPost,
} from '@/data/cmsBlog'
import {
  blogCategoryGroups as defaultCategoryGroups,
  posts as defaultPosts,
  type BlogAuthorProfile,
  type BlogPost,
} from '@/data/posts'
import {
  getPublicAuthorProfilesMap,
  type PublicAuthorProfile,
} from '@/src/lib/authors'

const DEFAULT_GROUPS: BlogCategoryGroupItem[] = defaultCategoryGroups.map((g) => ({
  group: g.group,
  items: [...g.items],
}))

const SCHEDULE_CHECK_TTL_MS = 30_000
let blogsSeedChecked = false
let categoriesSeedChecked = false
let lastScheduleCheckMs = 0
let inFlightScheduleCheck: Promise<{
  promotedCount: number
  promotedSlugs: string[]
}> | null = null

async function ensureDefaultBlogsSeeded(payload: Payload): Promise<void> {
  if (blogsSeedChecked) return
  try {
    const existing = await payload.find({
      collection: 'blog-posts',
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (existing.totalDocs > 0) {
      blogsSeedChecked = true
      return
    }

    const siteState = await payload.findGlobal({
      slug: 'site-state',
      depth: 0,
      overrideAccess: true,
    })

    if (siteState?.defaultBlogsSeeded) {
      blogsSeedChecked = true
      return
    }

    for (const post of defaultPosts) {
      const data = toCMSBlogInput(post)
      await payload.create({
        collection: 'blog-posts',
        data: data as unknown as Record<string, unknown>,
        overrideAccess: true,
      })
    }

    await payload.updateGlobal({
      slug: 'site-state',
      data: { defaultBlogsSeeded: true },
      overrideAccess: true,
    })
    blogsSeedChecked = true
  } catch {
    // Allow callers to handle fallback cleanly if DB tables aren't ready yet.
  }
}

export async function ensureDefaultCategoriesSeeded(
  payload: Payload,
): Promise<void> {
  if (categoriesSeedChecked) return
  try {
    const existing = await payload.find({
      collection: 'blog-categories',
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (existing.totalDocs > 0) {
      categoriesSeedChecked = true
      return
    }

    const siteState = await payload.findGlobal({
      slug: 'site-state',
      depth: 0,
      overrideAccess: true,
    })

    if (siteState?.defaultCategoriesSeeded) {
      categoriesSeedChecked = true
      return
    }

    for (const grp of defaultCategoryGroups) {
      for (const item of grp.items) {
        await payload.create({
          collection: 'blog-categories',
          data: {
            name: item,
            slug: makeBlogSlug(item),
            group: grp.group,
            status: 'active',
            deleted: false,
            deletedAt: '',
          },
          overrideAccess: true,
        })
      }
    }

    await payload.updateGlobal({
      slug: 'site-state',
      data: { defaultCategoriesSeeded: true },
      overrideAccess: true,
    })
    categoriesSeedChecked = true
  } catch {
    // Allow callers to handle fallback cleanly if DB tables aren't ready yet.
  }
}

export async function getAllAdminBlogCategories(): Promise<CMSBlogCategory[]> {
  const payload = await getPayload({ config })
  await ensureDefaultCategoriesSeeded(payload)

  const result = await payload.find({
    collection: 'blog-categories',
    sort: 'name',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  })

  return result.docs.map((doc) =>
    parseCMSBlogCategory(doc as unknown as Record<string, unknown>),
  )
}

export const getActiveBlogCategoryGroups = cache(
  async (): Promise<BlogCategoryGroupItem[]> => {
    try {
      const payload = await getPayload({ config })
      await ensureDefaultCategoriesSeeded(payload)

      const result = await payload.find({
        collection: 'blog-categories',
        where: {
          and: [
            { deleted: { not_equals: true } },
            { status: { not_equals: 'deleted' } },
          ],
        },
        sort: 'createdAt',
        limit: 200,
        depth: 0,
        overrideAccess: true,
      })

      if (result.totalDocs === 0) {
        const siteState = await payload
          .findGlobal({ slug: 'site-state', depth: 0, overrideAccess: true })
          .catch(() => null)
        if (siteState?.defaultCategoriesSeeded) {
          return []
        }
        return DEFAULT_GROUPS
      }

      const parsed = result.docs.map((doc) =>
        parseCMSBlogCategory(doc as unknown as Record<string, unknown>),
      )
      return groupActiveCategories(parsed)
    } catch {
      return DEFAULT_GROUPS
    }
  },
)

export async function publishDueScheduledPosts(
  providedPayload?: Payload,
  options?: { force?: boolean },
): Promise<{ promotedCount: number; promotedSlugs: string[] }> {
  const now = Date.now()
  if (!options?.force && lastScheduleCheckMs > 0 && now - lastScheduleCheckMs < SCHEDULE_CHECK_TTL_MS) {
    return { promotedCount: 0, promotedSlugs: [] }
  }
  if (inFlightScheduleCheck) {
    return inFlightScheduleCheck
  }

  inFlightScheduleCheck = (async () => {
    try {
      const payload = providedPayload ?? (await getPayload({ config }))
      const scheduled = await payload.find({
        collection: 'blog-posts',
        where: {
          and: [
            { deleted: { not_equals: true } },
            { status: { equals: 'scheduled' } },
          ],
        },
        limit: 100,
        depth: 0,
        overrideAccess: true,
      })

      const nowMs = Date.now()
      const promotedSlugs: string[] = []

      for (const doc of scheduled.docs) {
        const parsed = parseCMSBlogPost(doc as unknown as Record<string, unknown>)
        if (!isScheduledPostDue(parsed, nowMs)) continue

        const publishIso = parsed.scheduledAt || new Date(nowMs).toISOString()
        const publishDateKey = toIstDateKey(publishIso) || parsed.date || todayIsoDate()

        await payload.update({
          collection: 'blog-posts',
          id: parsed.id,
          data: {
            status: 'published',
            published: true,
            publishedAt: publishIso,
            date: publishDateKey,
            scheduledAt: '',
          },
          overrideAccess: true,
        })
        if (parsed.slug) promotedSlugs.push(parsed.slug)
      }

      lastScheduleCheckMs = Date.now()
      return {
        promotedCount: promotedSlugs.length,
        promotedSlugs,
      }
    } catch {
      return { promotedCount: 0, promotedSlugs: [] }
    } finally {
      inFlightScheduleCheck = null
    }
  })()

  return inFlightScheduleCheck
}

export const getPublishedBlogPosts = cache(async (): Promise<BlogPost[]> => {
  try {
    const payload = await getPayload({ config })
    await ensureDefaultBlogsSeeded(payload)
    await publishDueScheduledPosts(payload)

    const [result, authorMap] = await Promise.all([
      payload.find({
        collection: 'blog-posts',
        where: {
          and: [
            { published: { equals: true } },
            { deleted: { not_equals: true } },
            { status: { equals: 'published' } },
          ],
        },
        sort: '-date',
        limit: 100,
        depth: 0,
        overrideAccess: true,
      }),
      getPublicAuthorProfilesMap(),
    ])

    if (result.totalDocs === 0) {
      const siteState = await payload
        .findGlobal({ slug: 'site-state', depth: 0, overrideAccess: true })
        .catch(() => null)
      if (siteState?.defaultBlogsSeeded) {
        return []
      }
      return defaultPosts
    }

    const parsed = sortBlogsByLatest(
      result.docs.map((doc) =>
        parseCMSBlogPost(doc as unknown as Record<string, unknown>),
      ),
    )
    return parsed.map((post) => {
      const linked = post.authorUserId ? authorMap.get(post.authorUserId) : undefined
      const profile: BlogAuthorProfile | undefined = linked
        ? {
            ...linked,
            name: post.author && post.author !== 'NextAd Team' ? post.author : linked.name,
            avatar: post.authorImage || linked.avatar,
          }
        : undefined
      return toFrontendBlogPost(post, profile)
    })
  } catch {
    return defaultPosts
  }
})

export const getPublishedBlogPostBySlug = cache(
  async (slug: string): Promise<BlogPost | null> => {
    try {
      const payload = await getPayload({ config })
      await ensureDefaultBlogsSeeded(payload)
      await publishDueScheduledPosts(payload)

      const [result, authorMap] = await Promise.all([
        payload.find({
          collection: 'blog-posts',
          where: {
            and: [
              { slug: { equals: slug } },
              { published: { equals: true } },
              { deleted: { not_equals: true } },
              { status: { equals: 'published' } },
            ],
          },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        }),
        getPublicAuthorProfilesMap(),
      ])

      const doc = result.docs[0]
      if (!doc) return null

      const parsed = parseCMSBlogPost(doc as unknown as Record<string, unknown>)
      const linked = parsed.authorUserId ? authorMap.get(parsed.authorUserId) : undefined
      const profile: BlogAuthorProfile | undefined = linked
        ? {
            ...linked,
            name: parsed.author && parsed.author !== 'NextAd Team' ? parsed.author : linked.name,
            avatar: parsed.authorImage || linked.avatar,
          }
        : undefined
      return toFrontendBlogPost(parsed, profile)
    } catch {
      return defaultPosts.find((post) => post.slug === slug) ?? null
    }
  },
)

export async function getPublishedBlogPostsByAuthor(
  author: PublicAuthorProfile,
): Promise<BlogPost[]> {
  const allPosts = await getPublishedBlogPosts()
  const normalizedAuthorName = author.name.trim().toLowerCase()
  return allPosts.filter((post) => {
    if (post.authorUserId && post.authorUserId === author.id) return true
    if (
      normalizedAuthorName &&
      post.author.trim().toLowerCase() === normalizedAuthorName
    ) {
      return true
    }
    return false
  })
}

export async function getAllAdminBlogPosts(): Promise<CMSBlogPost[]> {
  const payload = await getPayload({ config })
  await ensureDefaultBlogsSeeded(payload)
  await publishDueScheduledPosts(payload)

  const result = await payload.find({
    collection: 'blog-posts',
    sort: '-date',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  })

  return sortBlogsByLatest(
    result.docs.map((doc) =>
      parseCMSBlogPost(doc as unknown as Record<string, unknown>),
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

export function computeBlogStats(
  posts: CMSBlogPost[],
  targetDate = todayIsoDate(),
): BlogStatsResponse {
  let publishedAll = 0
  let scheduledAll = 0
  let unpublishedAll = 0
  let deletedAll = 0
  let publishedToday = 0
  let unpublishedToday = 0

  for (const post of posts) {
    if (post.deleted || post.status === 'deleted') {
      deletedAll += 1
      continue
    }

    if (post.status === 'scheduled') {
      scheduledAll += 1
      continue
    }

    if (post.status === 'published' && post.published) {
      publishedAll += 1
      const pubDateKey = post.publishedAt
        ? toIstDateKey(post.publishedAt)
        : toIstDateKey(post.createdAt) || post.date.slice(0, 10)
      if (pubDateKey === targetDate) {
        publishedToday += 1
      }
    } else {
      unpublishedAll += 1
      const unpubDateKey =
        toIstDateKey(post.updatedAt) ||
        toIstDateKey(post.createdAt) ||
        post.date.slice(0, 10)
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
      total: publishedAll + scheduledAll + unpublishedAll + deletedAll,
      published: publishedAll,
      scheduled: scheduledAll,
      unpublished: unpublishedAll,
      deleted: deletedAll,
    },
  }
}

export async function getBlogStats(
  targetDate = todayIsoDate(),
): Promise<BlogStatsResponse> {
  const posts = await getAllAdminBlogPosts()
  return computeBlogStats(posts, targetDate)
}
