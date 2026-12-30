import type { GlobalConfig } from 'payload'
import { revalidatePageSeoRoutes } from '@/src/lib/revalidate'
import { isActiveAdminUser } from '@/src/lib/security'

export const PageSeo: GlobalConfig = {
  slug: 'page-seo',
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
        revalidatePageSeoRoutes()
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'entries',
      type: 'json',
      defaultValue: {},
    },
  ],
}
