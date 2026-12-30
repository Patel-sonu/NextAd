import type { Metadata } from 'next'
import PortfolioExplorer from '@/components/sections/PortfolioExplorer'
import JsonLd from '@/components/ui/JsonLd'
import { getPublishedPortfolioItems } from '@/src/lib/portfolio'
import { resolvePageSeo } from '@/data/pageSeo'
import { getPageSeo } from '@/src/lib/pageSeo'
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from '@/src/lib/seo'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const seoOverride = await getPageSeo('/portfolio')
  const resolved = resolvePageSeo(seoOverride, {
    path: '/portfolio',
    title: 'Portfolio & Case Studies',
    description:
      'Explore NextAd digital marketing case studies, SEO ranking wins, Google Ads ROI improvements, Meta Ads creatives, and lead generation results.',
  })

  return buildPageMetadata({
    title: resolved.title,
    description: resolved.description,
    path: resolved.slug,
    absoluteTitle: resolved.hasCustomTitle,
    keywords: [
      ...DEFAULT_SEO_KEYWORDS,
      'digital marketing case studies India',
      'NextAd portfolio',
    ],
  })
}

export default async function PortfolioPage() {
  const items = await getPublishedPortfolioItems()
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Portfolio', path: '/portfolio' },
  ])

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <PortfolioExplorer items={items} />
    </>
  )
}
