import type { AdminViewServerProps } from 'payload'
import { DEFAULT_SEO_PAGES, normalizeSeoPath } from '@/data/pageSeo'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import { getPublishedBlogPosts } from '@/src/lib/blogPosts'
import { getPageSeoMap } from '@/src/lib/pageSeo'
import { getPublishedPortfolioItems } from '@/src/lib/portfolio'
import { getPublishedFrontendServices } from '@/src/lib/services'
import AdminWorkspace from './AdminWorkspace'
import SeoAdminView, { type SeoAdminPageItem } from './SeoAdminView'

export default async function SeoAdminViewServer({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  await requireActiveAdminPage(initPageResult.req.user)

  const [initialEntries, services, portfolioItems, blogPosts] =
    await Promise.all([
      getPageSeoMap(),
      getPublishedFrontendServices().catch(() => []),
      getPublishedPortfolioItems().catch(() => []),
      getPublishedBlogPosts().catch(() => []),
    ])

  const seenPaths = new Set(
    DEFAULT_SEO_PAGES.map((page) => normalizeSeoPath(page.path)),
  )

  const pages: SeoAdminPageItem[] = DEFAULT_SEO_PAGES.map((page) => ({
    ...page,
  }))

  for (const service of services) {
    if (!service.slug) continue
    const path = normalizeSeoPath(`/services/${service.slug}`)
    if (seenPaths.has(path)) continue
    seenPaths.add(path)
    pages.push({
      path,
      label: service.title,
      group: 'Service Pages',
      defaultTitle: service.title,
      defaultDescription: service.description || '',
    })
  }

  for (const item of portfolioItems) {
    if (!item.slug) continue
    const path = normalizeSeoPath(`/portfolio/${item.slug}`)
    if (seenPaths.has(path)) continue
    seenPaths.add(path)
    pages.push({
      path,
      label: item.title,
      group: 'Portfolio Pages',
      defaultTitle: `${item.title} — Portfolio`,
      defaultDescription: item.summary || '',
    })
  }

  for (const post of blogPosts) {
    if (!post.slug) continue
    const path = normalizeSeoPath(`/blog/${post.slug}`)
    if (seenPaths.has(path)) continue
    seenPaths.add(path)
    pages.push({
      path,
      label: post.title,
      group: 'Blog Posts',
      defaultTitle: post.metaTitle || post.title,
      defaultDescription: post.metaDescription || post.excerpt || '',
    })
  }

  return (
    <AdminWorkspace>
      <SeoAdminView pages={pages} initialEntries={initialEntries} />
    </AdminWorkspace>
  )
}
