import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CMSServicePage from '@/components/sections/CMSServicePage'
import JsonLd from '@/components/ui/JsonLd'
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
  const service = await getPublishedServiceBySlug(slug)
  if (!service) return { title: 'Service Not Found' }

  return buildPageMetadata({
    title: service.title,
    description: service.description || service.intro || service.focus,
    path: `/services/${service.slug}`,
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
