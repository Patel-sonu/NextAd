import type { GlobalConfig } from 'payload'
import { revalidateFaqRoutes } from '@/src/lib/revalidate'
import { isActiveAdminUser } from '@/src/lib/security'

export const FaqContent: GlobalConfig = {
  slug: 'faq-content',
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
        revalidateFaqRoutes()
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'items',
      type: 'json',
    },
  ],
}
