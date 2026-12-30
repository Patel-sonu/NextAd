import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CMSServicePage from '@/components/sections/CMSServicePage'
import JsonLd from '@/components/ui/JsonLd'
import { resolvePageSeo } from '@/data/pageSeo'
import { getPageSeo } from '@/src/lib/pageSeo'
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
  getServiceJsonLd,
} from '@/src/lib/seo'
import {
  getPublishedFrontendServices,
  getPublishedServiceBySlug,
} from '@/src/lib/services'

export const revalidate = 300

const STATIC_SERVICE_SLUGS = new Set([
  'seo-services-indore',
  'google-ads-agency-indore',
  'meta-ads-agency-indore',
  'social-media-marketing-indore',
  'lead-generation-services',
  'performance-marketing',
])

export async function generateStaticParams() {
  try {
    const items = await getPublishedFrontendServices()
    return items
      .filter((svc) => svc.slug && !STATIC_SERVICE_SLUGS.has(svc.slug))
      .map((svc) => ({ slug: svc.slug }))
  } catch {
    return []
  }
}

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [service, seoOverride] = await Promise.all([
    getPublishedServiceBySlug(slug),
    getPageSeo(`/services/${slug}`),
  ])
  if (!service) return { title: 'Service Not Found' }

  const resolved = resolvePageSeo(seoOverride, {
    path: `/services/${service.slug}`,
    title: service.title,
    description: service.description || service.intro || service.focus,
  })

  return buildPageMetadata({
    title: resolved.title,
    description: resolved.description,
    path: resolved.slug,
    absoluteTitle: resolved.hasCustomTitle,
    keywords: [
      service.title,
      service.category,
      ...DEFAULT_SEO_KEYWORDS,
    ].filter(Boolean),
  })
}

export default async function DynamicServiceDetailPage({ params }: Props) {
  const { slug } = await params
  const service = await getPublishedServiceBySlug(slug)

  if (!service) {
    notFound()
  }

  const path = `/services/${service.slug}`
  const description = service.description || service.intro || service.focus

  return (
    <>
      <JsonLd
        data={[
          getServiceJsonLd({ name: service.title, description, path }),
          getBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Services', path: '/services' },
            { name: service.title, path },
          ]),
        ]}
      />
      <CMSServicePage service={service} />
    </>
  )
}
