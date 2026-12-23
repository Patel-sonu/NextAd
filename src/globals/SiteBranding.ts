import type { GlobalConfig } from 'payload'
import { revalidateSiteBrandingRoutes } from '@/src/lib/revalidate'
import { isActiveAdminUser } from '@/src/lib/security'

export const SiteBranding: GlobalConfig = {
  slug: 'site-branding',
  admin: {
    hidden: true,
  },
  access: {
    read: () => true,
    update: ({ req }) => isActiveAdminUser(req.user),
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidateSiteBrandingRoutes()
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'siteName',
      type: 'text',
      defaultValue: 'NextAd',
    },
    {
      name: 'tabTitle',
      type: 'text',
      defaultValue: 'NextAd — Grow Beyond Limits',
    },
    {
      name: 'faviconData',
      type: 'textarea',
      defaultValue: '',
    },
    {
      name: 'faviconMimeType',
      type: 'text',
      defaultValue: 'image/png',
    },
    {
      name: 'faviconUpdatedAt',
      type: 'text',
      defaultValue: '',
    },
  ],
}
