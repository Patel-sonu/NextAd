import { requireActiveAdminRequest } from '@/src/lib/adminAuth'
import { getPortfolioStats } from '@/src/lib/portfolio'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const dateParam = searchParams.get('date') || undefined

  try {
    const stats = await getPortfolioStats(dateParam)
    return Response.json(stats, {
      headers: {
        'Cache-Control': 'no-store',
      },
    })
  } catch {
    return Response.json(
      { error: 'Could not compute portfolio stats.' },
      { status: 500 },
    )
  }
}
