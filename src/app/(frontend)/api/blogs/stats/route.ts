import { requireActiveAdminRequest } from '@/src/lib/adminAuth'
import { getBlogStats } from '@/src/lib/blogPosts'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const dateParam = searchParams.get('date') || undefined

  try {
    const stats = await getBlogStats(dateParam)
    return Response.json(stats, {
      headers: {
        'Cache-Control': 'no-store',
      },
    })
  } catch {
    return Response.json(
      { error: 'Could not compute blog stats.' },
      { status: 500 },
    )
  }
}
