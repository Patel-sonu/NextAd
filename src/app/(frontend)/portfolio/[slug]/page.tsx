import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CMSPortfolioPage from '@/components/sections/CMSPortfolioPage'
import JsonLd from '@/components/ui/JsonLd'
import {
  getPublishedPortfolioBySlug,
  getPublishedPortfolioItems,
} from '@/src/lib/portfolio'
import { resolvePageSeo } from '@/data/pageSeo'
import { getPageSeo } from '@/src/lib/pageSeo'
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from '@/src/lib/seo'

export const revalidate = 300

export async function generateStaticParams() {
  try {
    const items = await getPublishedPortfolioItems()
    return items.filter((item) => Boolean(item.slug)).map((item) => ({ slug: item.slug }))
  } catch {
    return []
  }
}

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [item, seoOverride] = await Promise.all([
    getPublishedPortfolioBySlug(slug),
    getPageSeo(`/portfolio/${slug}`),
  ])
  if (!item) return { title: 'Project Not Found' }

  const resolved = resolvePageSeo(seoOverride, {
    path: `/portfolio/${item.slug}`,
    title: `${item.title} — Portfolio`,
    description: item.summary,
  })

  return buildPageMetadata({
    title: resolved.title,
    description: resolved.description,
    path: resolved.slug,
    absoluteTitle: resolved.hasCustomTitle,
    image: item.image || undefined,
    keywords: [item.title, item.category, item.client, ...DEFAULT_SEO_KEYWORDS].filter(
      Boolean,
    ),
  })
}

export default async function PortfolioDetailPage({ params }: Props) {
  const { slug } = await params
  const [item, allItems] = await Promise.all([
    getPublishedPortfolioBySlug(slug),
    getPublishedPortfolioItems(),
  ])

  if (!item) {
    notFound()
  }

  const relatedItems = allItems
    .filter((entry) => entry.slug !== item.slug)
    .slice(0, 3)

  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Portfolio', path: '/portfolio' },
    { name: item.title, path: `/portfolio/${item.slug}` },
  ])

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <CMSPortfolioPage item={item} relatedItems={relatedItems} />
    </>
  )
}
