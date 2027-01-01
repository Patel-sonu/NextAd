import type { CollectionConfig } from 'payload'
import { removePageSeoEntries } from '@/src/lib/pageSeo'
import { revalidateAuthorRoutes } from '@/src/lib/revalidate'
import { ADMIN_TOKEN_TTL_SECONDS, isActiveAdminUser } from '@/src/lib/security'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: ADMIN_TOKEN_TTL_SECONDS,
  },
  admin: {
    hidden: true,
    useAsTitle: 'email',
  },
  access: {
    admin: ({ req }) => isActiveAdminUser(req.user),
    create: ({ req }) => isActiveAdminUser(req.user),
    delete: ({ req }) => isActiveAdminUser(req.user),
    read: ({ req }) => isActiveAdminUser(req.user),
    update: ({ req }) => isActiveAdminUser(req.user),
  },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        const slug =
          typeof doc?.profileSlug === 'string' && doc.profileSlug
            ? doc.profileSlug
            : doc?.id !== undefined
              ? String(doc.id)
              : undefined
        const prevSlug =
          typeof previousDoc?.profileSlug === 'string' && previousDoc.profileSlug
            ? previousDoc.profileSlug
            : previousDoc?.id !== undefined
              ? String(previousDoc.id)
              : undefined
        const isInactive = doc?.active === false || doc?.status === 'inactive'
        const pathsToDrop: string[] = []

        if (prevSlug && prevSlug !== slug) {
          pathsToDrop.push(`/author/${prevSlug}`)
          revalidateAuthorRoutes(prevSlug)
        }
        if (isInactive && slug) {
          pathsToDrop.push(`/author/${slug}`)
        }
        if (pathsToDrop.length > 0) {
          await removePageSeoEntries(pathsToDrop, req.payload)
        }

        revalidateAuthorRoutes(slug)
        return doc
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        const slug =
          typeof doc?.profileSlug === 'string' && doc.profileSlug
            ? doc.profileSlug
            : doc?.id !== undefined
              ? String(doc.id)
              : undefined
        if (slug) {
          await removePageSeoEntries([`/author/${slug}`], req.payload)
        }
        revalidateAuthorRoutes(slug)
      },
    ],
    beforeLogin: [
      ({ user }) => {
        if (!isActiveAdminUser(user)) {
          throw new Error(
            'Access denied. Only active users with the admin role can sign in.',
          )
        }
        return user
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'admin',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'User', value: 'user' },
      ],
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'status',
      type: 'text',
      defaultValue: 'active',
    },
    {
      name: 'profileSlug',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'designation',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'avatar',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'bio',
      type: 'textarea',
      defaultValue: '',
    },
    {
      name: 'linkedin',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'instagram',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'facebook',
      type: 'text',
      defaultValue: '',
    },
  ],
}
