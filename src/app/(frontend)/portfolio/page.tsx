import type { Metadata } from 'next'
import PortfolioExplorer from '@/components/sections/PortfolioExplorer'
import JsonLd from '@/components/ui/JsonLd'
import { getPublishedPortfolioItems } from '@/src/lib/portfolio'
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from '@/src/lib/seo'

export const revalidate = 300

export const metadata: Metadata = buildPageMetadata({
  title: 'Portfolio & Case Studies',
  description:
    'Explore NextAd digital marketing case studies, SEO ranking wins, Google Ads ROI improvements, Meta Ads creatives, and lead generation results.',
  path: '/portfolio',
  keywords: [
    ...DEFAULT_SEO_KEYWORDS,
    'digital marketing case studies India',
    'NextAd portfolio',
  ],
})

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
