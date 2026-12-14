import type { GlobalConfig } from 'payload'
import { revalidateContactFormRoutes } from '@/src/lib/revalidate'
import { isActiveAdminUser } from '@/src/lib/security'

export const ContactFormConfig: GlobalConfig = {
  slug: 'contact-form-config',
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
        revalidateContactFormRoutes()
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'serviceFieldLabel',
      type: 'text',
      defaultValue: 'Primary Service Needed',
    },
    {
      name: 'serviceOptions',
      type: 'json',
    },
    {
      name: 'serviceOptionsInitialized',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'customFields',
      type: 'json',
    },
  ],
}
