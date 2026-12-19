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
    {
      name: 'whatsappNumber',
      type: 'text',
      defaultValue: '918922945148',
    },
    {
      name: 'founderWhatsappNumber',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'contactPhone',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'contactEmail',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'addressDisplay',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'mapsUrl',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'openingHours',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'linkedinUrl',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'instagramUrl',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'facebookUrl',
      type: 'text',
      defaultValue: '',
    },
    {
      name: 'socialLinks',
      type: 'json',
    },
  ],
}
