import type { GlobalConfig } from 'payload'
import { defaultOwnerProfile } from '@/data/ownerProfile'
import { revalidateOwnerRoutes } from '@/src/lib/revalidate'

export const OwnerProfile: GlobalConfig = {
  slug: 'owner-profile',
  admin: {
    hidden: true,
  },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidateOwnerRoutes()
        return doc
      },
    ],
  },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: defaultOwnerProfile.eyebrow },
    {
      name: 'headingPrefix',
      type: 'text',
      defaultValue: defaultOwnerProfile.headingPrefix,
    },
    {
      name: 'headingHighlight',
      type: 'text',
      defaultValue: defaultOwnerProfile.headingHighlight,
    },
    {
      name: 'name',
      type: 'text',
      required: true,
      defaultValue: defaultOwnerProfile.name,
    },
    { name: 'role', type: 'text', defaultValue: defaultOwnerProfile.role },
    { name: 'company', type: 'text', defaultValue: defaultOwnerProfile.company },
    { name: 'location', type: 'text', defaultValue: defaultOwnerProfile.location },
    { name: 'phone', type: 'text', defaultValue: '' },
    { name: 'whatsappNumber', type: 'text', defaultValue: '' },
    { name: 'email', type: 'text', defaultValue: '' },
    {
      name: 'experienceYears',
      type: 'text',
      defaultValue: defaultOwnerProfile.experienceYears,
    },
    { name: 'photo', type: 'text', defaultValue: defaultOwnerProfile.photo },
    { name: 'quote', type: 'textarea', defaultValue: defaultOwnerProfile.quote },
    { name: 'bio', type: 'textarea', defaultValue: defaultOwnerProfile.bio },
    {
      name: 'highlights',
      type: 'json',
      defaultValue: defaultOwnerProfile.highlights,
    },
    {
      name: 'skills',
      type: 'json',
      defaultValue: defaultOwnerProfile.skills,
    },
    {
      name: 'experiences',
      type: 'json',
      defaultValue: defaultOwnerProfile.experiences,
    },
    {
      name: 'projects',
      type: 'json',
      defaultValue: defaultOwnerProfile.projects,
    },
  ],
}
