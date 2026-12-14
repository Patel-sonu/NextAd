import type { GlobalConfig } from 'payload'
import { revalidateHeroRoutes } from '@/src/lib/revalidate'

export const HeroSection: GlobalConfig = {
  slug: 'hero-section',
  admin: {
    group: false,
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidateHeroRoutes()
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: 'Digital Marketing Agency in Indore That Drives Business Growth',
      admin: {
        description: 'This will be displayed as the main heading (Bold & Capitalized).',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
      defaultValue:
        'Grow your business with data-driven digital marketing strategies designed to increase online visibility, attract the right audience, and generate qualified leads.',
    },
  ],
}