import type { CollectionConfig, Where } from 'payload'
import { removePageSeoEntries } from '@/src/lib/pageSeo'
import { revalidateServiceRoutes } from '@/src/lib/revalidate'

export const Services: CollectionConfig = {
  slug: 'services',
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
      async ({ doc, previousDoc, req }) => {
        const slug = typeof doc?.slug === 'string' ? doc.slug : undefined
        const prevSlug =
          typeof previousDoc?.slug === 'string' ? previousDoc.slug : undefined
        const isDeleted = doc?.deleted === true || doc?.status === 'deleted'
        const pathsToDrop: string[] = []

        if (prevSlug && prevSlug !== slug) {
          pathsToDrop.push(`/services/${prevSlug}`)
          revalidateServiceRoutes(prevSlug)
        }
        if (isDeleted && slug) {
          pathsToDrop.push(`/services/${slug}`)
        }
        if (pathsToDrop.length > 0) {
          await removePageSeoEntries(pathsToDrop, req.payload)
        }

        revalidateServiceRoutes(slug)
        return doc
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        const slug = typeof doc?.slug === 'string' ? doc.slug : undefined
        if (slug) {
          await removePageSeoEntries([`/services/${slug}`], req.payload)
        }
        revalidateServiceRoutes(slug)
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true },
    { name: 'category', type: 'text' },
    { name: 'description', type: 'textarea' },
    { name: 'metricLabel', type: 'text' },
    { name: 'metricValue', type: 'text' },
    { name: 'eyebrow', type: 'text' },
    { name: 'intro', type: 'textarea' },
    { name: 'focus', type: 'textarea' },
    { name: 'accent', type: 'text' },
    { name: 'secondary', type: 'text' },
    { name: 'background', type: 'text' },
    { name: 'surface', type: 'text' },
    { name: 'sections', type: 'json' },
    { name: 'process', type: 'json' },
    { name: 'outcomes', type: 'json' },
    { name: 'faqs', type: 'json' },
    { name: 'sortOrder', type: 'number', defaultValue: 0 },
    { name: 'published', type: 'checkbox', defaultValue: true },
    { name: 'status', type: 'text', defaultValue: 'published' },
    { name: 'deleted', type: 'checkbox', defaultValue: false },
    { name: 'deletedAt', type: 'text' },
    { name: 'publishedAt', type: 'text' },
  ],
}
