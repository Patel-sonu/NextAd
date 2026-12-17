import {
  getPublishedPortfolioBySlug,
  getPublishedPortfolioItems,
} from '@/src/lib/portfolio'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params
  const [item, allItems] = await Promise.all([
    getPublishedPortfolioBySlug(slug),
    getPublishedPortfolioItems(),
  ])

  if (!item) {
    return Response.json({ error: 'Portfolio project not found.' }, { status: 404 })
  }

  const relatedItems = allItems
    .filter((entry) => entry.slug !== item.slug)
    .slice(0, 3)

  return Response.json(
    { item, relatedItems },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  )
}
