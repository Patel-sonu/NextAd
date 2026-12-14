import type { CollectionConfig, Where } from 'payload'
import { revalidatePortfolioRoutes } from '@/src/lib/revalidate'

export const Portfolio: CollectionConfig = {
  slug: 'portfolio',
  admin: {
    hidden: true,
    useAsTitle: 'title',
  },
  access: {
    create: ({ req }) => Boolean(req.user),
    delete: () => false, // Soft delete only via status & deleted fields
    read: ({ req }) => {
      if (req.user) return true
      const publicOnly: Where = {
        and: [
          { published: { equals: true } },
          { deleted: { not_equals: true } },
        ],
      }
      return publicOnly
    },
    update: ({ req }) => Boolean(req.user),
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        const slug = typeof doc?.slug === 'string' ? doc.slug : undefined
        revalidatePortfolioRoutes(slug)
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        const slug = typeof doc?.slug === 'string' ? doc.slug : undefined
        revalidatePortfolioRoutes(slug)
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true },
    { name: 'client', type: 'text' },
    { name: 'category', type: 'text' },
    { name: 'industry', type: 'text' },
    { name: 'metricLabel', type: 'text' },
    { name: 'metricValue', type: 'text' },
    { name: 'summary', type: 'textarea' },
    { name: 'image', type: 'text' },
    { name: 'gallery', type: 'json' },
    { name: 'challenge', type: 'textarea' },
    { name: 'solution', type: 'textarea' },
    { name: 'deliverables', type: 'json' },
    { name: 'results', type: 'json' },
    { name: 'sections', type: 'json' },
    { name: 'testimonialQuote', type: 'textarea' },
    { name: 'testimonialAuthor', type: 'text' },
    { name: 'liveUrl', type: 'text' },
    { name: 'completedDate', type: 'text' },
    { name: 'featured', type: 'checkbox', defaultValue: false },
    { name: 'published', type: 'checkbox', defaultValue: true },
    { name: 'status', type: 'text', defaultValue: 'published' },
    { name: 'deleted', type: 'checkbox', defaultValue: false },
    { name: 'deletedAt', type: 'text' },
    { name: 'publishedAt', type: 'text' },
  ],
}
