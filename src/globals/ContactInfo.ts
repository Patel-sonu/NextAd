import type { GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'

export const ContactInfo: GlobalConfig = {
  slug: 'contact-info',
  label: 'Contact Info',
  access: { read: () => true },
  hooks: {
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath('/contact-us')
          revalidatePath('/terms-and-conditions')
          revalidatePath('/privacy-policy')
        } catch {
          // Ignore when triggered outside a Next.js request lifecycle.
        }
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      defaultValue: 'hello@nextad.in',
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
    },
    {
      name: 'whatsapp',
      type: 'text',
      admin: { description: 'With country code, digits only' },
    },
    {
      name: 'address',
      type: 'textarea',
      required: true,
      defaultValue:
        'A108, Singapore Nest, Kalod Hala, Indore, Madhya Pradesh 452010',
    },
    {
      name: 'mapLink',
      type: 'text',
      label: 'Google Maps link',
    },
  ],
}
