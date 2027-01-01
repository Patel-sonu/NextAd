import type { CollectionConfig, Where } from 'payload'
import { removePageSeoEntries } from '@/src/lib/pageSeo'
import { revalidateBlogRoutes } from '@/src/lib/revalidate'

export const BlogPosts: CollectionConfig = {
  slug: 'blog-posts',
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
    beforeChange: [
      ({ data }) => {
        if (!data) return data
        if (data.deleted === true || data.status === 'deleted') {
          return {
            ...data,
            status: 'deleted',
            published: false,
            scheduledAt: '',
          }
        }
        if (data.status === 'scheduled' && typeof data.scheduledAt === 'string' && data.scheduledAt.trim()) {
          return {
            ...data,
            published: false,
            scheduledAt: data.scheduledAt.trim(),
          }
        }
        if (data.status === 'scheduled') {
          return {
            ...data,
            status: 'unpublished',
            published: false,
            scheduledAt: '',
          }
        }
        return {
          ...data,
          scheduledAt: '',
        }
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        const slug = typeof doc?.slug === 'string' ? doc.slug : undefined
        const prevSlug =
          typeof previousDoc?.slug === 'string' ? previousDoc.slug : undefined
        const isDeleted = doc?.deleted === true || doc?.status === 'deleted'
        const pathsToDrop: string[] = []

        if (prevSlug && prevSlug !== slug) {
          pathsToDrop.push(`/blog/${prevSlug}`)
          revalidateBlogRoutes(prevSlug)
        }
        if (isDeleted && slug) {
          pathsToDrop.push(`/blog/${slug}`)
        }
        if (pathsToDrop.length > 0) {
          await removePageSeoEntries(pathsToDrop, req.payload)
        }

        revalidateBlogRoutes(slug)
        return doc
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        const slug = typeof doc?.slug === 'string' ? doc.slug : undefined
        if (slug) {
          await removePageSeoEntries([`/blog/${slug}`], req.payload)
        }
        revalidateBlogRoutes(slug)
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true },
    { name: 'excerpt', type: 'textarea' },
    { name: 'content', type: 'json' },
    { name: 'sections', type: 'json' },
    { name: 'keyTakeaway', type: 'textarea' },
    { name: 'faqs', type: 'json' },
    { name: 'category', type: 'text' },
    { name: 'categoryGroup', type: 'text' },
    { name: 'subcategory', type: 'text' },
    { name: 'date', type: 'text' },
    { name: 'readTime', type: 'text' },
    { name: 'image', type: 'text' },
    { name: 'author', type: 'text' },
    { name: 'authorUserId', type: 'text', defaultValue: '' },
    { name: 'authorImage', type: 'text', defaultValue: '' },
    { name: 'metaTitle', type: 'text', defaultValue: '' },
    { name: 'metaDescription', type: 'textarea', defaultValue: '' },
    { name: 'seoKeywords', type: 'text', defaultValue: '' },
    { name: 'published', type: 'checkbox', defaultValue: true },
    {
      name: 'status',
      type: 'text',
      defaultValue: 'published',
    },
    { name: 'deleted', type: 'checkbox', defaultValue: false },
    { name: 'deletedAt', type: 'text' },
    { name: 'publishedAt', type: 'text' },
    { name: 'scheduledAt', type: 'text', defaultValue: '' },
  ],
}
