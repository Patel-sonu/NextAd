import type { GlobalConfig } from 'payload'

export const SiteState: GlobalConfig = {
  slug: 'site-state',
  admin: {
    hidden: true,
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'defaultBlogsSeeded',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'defaultCategoriesSeeded',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'defaultPortfolioSeeded',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'defaultBrandingSeeded',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'defaultFaqSeeded',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'defaultPrivacySeeded',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
