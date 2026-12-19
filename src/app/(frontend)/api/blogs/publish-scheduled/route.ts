import { requireActiveAdminRequest } from '@/src/lib/adminAuth'
import { publishDueScheduledPosts } from '@/src/lib/blogPosts'
import { revalidateBlogRoutes } from '@/src/lib/revalidate'

export const dynamic = 'force-dynamic'

function hasValidCronSecret(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim()
  if (!secret) return false
  const auth = request.headers.get('authorization') || ''
  return auth === `Bearer ${secret}`
}

async function handlePublishScheduled(request: Request) {
  const isCron = hasValidCronSecret(request)
  if (!isCron) {
    const admin = await requireActiveAdminRequest(request)
    if (!admin) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  const result = await publishDueScheduledPosts(undefined, { force: true })
  if (result.promotedCount > 0) {
    revalidateBlogRoutes()
    for (const slug of result.promotedSlugs) {
      revalidateBlogRoutes(slug)
    }
  }

  return Response.json(
    {
      ...result,
      checkedAt: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  )
}

export async function GET(request: Request) {
  return handlePublishScheduled(request)
}

export async function POST(request: Request) {
  return handlePublishScheduled(request)
}
