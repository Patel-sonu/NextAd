import { getPublishedPortfolioItems } from '@/src/lib/portfolio'

export const dynamic = 'force-dynamic'

export async function GET() {
  const items = await getPublishedPortfolioItems()

  return Response.json(
    { items },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  )
}
