import type { GlobalConfig } from 'payload'
import { defaultPrivacyPolicy } from '@/data/privacyPolicy'
import { revalidatePrivacyRoutes } from '@/src/lib/revalidate'
import { isActiveAdminUser } from '@/src/lib/security'

export const PrivacyPolicy: GlobalConfig = {
  slug: 'privacy-policy',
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
        revalidatePrivacyRoutes()
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'lastUpdated',
      type: 'text',
      defaultValue: defaultPrivacyPolicy.lastUpdated,
    },
    {
      name: 'intro',
      type: 'textarea',
      defaultValue: defaultPrivacyPolicy.intro,
    },
    {
      name: 'sections',
      type: 'json',
      defaultValue: defaultPrivacyPolicy.sections,
    },
  ],
}
