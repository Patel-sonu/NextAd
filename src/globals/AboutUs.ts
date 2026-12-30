import type { GlobalConfig } from 'payload'
import { DEFAULT_ABOUT_US_CONTENT } from '@/src/lib/aboutUsDefaults'
import { revalidateAboutUsRoutes } from '@/src/lib/revalidate'
import { isActiveAdminUser } from '@/src/lib/security'

export const AboutUs: GlobalConfig = {
  slug: 'about-us',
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
        revalidateAboutUsRoutes()
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: DEFAULT_ABOUT_US_CONTENT.title,
      admin: {
        description:
          'Main SEO H1 heading and page title displayed on the About Us page.',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
      defaultValue: DEFAULT_ABOUT_US_CONTENT.description,
      admin: {
        description:
          'About Us intro copy and SEO meta description. Separate paragraphs with a blank line.',
      },
    },
  ],
}
