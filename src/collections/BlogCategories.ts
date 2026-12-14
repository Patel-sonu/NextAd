import type { CollectionConfig } from 'payload'
import { revalidateBlogRoutes } from '@/src/lib/revalidate'

export const BlogCategories: CollectionConfig = {
  slug: 'blog-categories',
  admin: {
    hidden: true,
    useAsTitle: 'name',
  },
  access: {
    create: ({ req }) => Boolean(req.user),
    delete: () => false, // Soft delete only via status & deleted fields
    read: ({ req }) => (req.user ? true : { deleted: { not_equals: true } }),
    update: ({ req }) => Boolean(req.user),
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidateBlogRoutes()
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true },
    { name: 'group', type: 'text', required: true },
    {
      name: 'status',
      type: 'text',
      defaultValue: 'active',
    },
    { name: 'deleted', type: 'checkbox', defaultValue: false },
    { name: 'deletedAt', type: 'text' },
  ],
}
