import type { CollectionConfig, Where } from 'payload'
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
      ({ doc }) => {
        const slug = typeof doc?.slug === 'string' ? doc.slug : undefined
        revalidateServiceRoutes(slug)
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        const slug = typeof doc?.slug === 'string' ? doc.slug : undefined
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
