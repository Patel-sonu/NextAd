import type { CollectionConfig } from 'payload'
import { isActiveAdminUser } from '@/src/lib/security'

export const ContactInquiries: CollectionConfig = {
  slug: 'contact-inquiries',
  admin: {
    hidden: true,
    useAsTitle: 'name',
  },
  access: {
    create: ({ req }) => isActiveAdminUser(req.user),
    read: ({ req }) => isActiveAdminUser(req.user),
    update: ({ req }) => isActiveAdminUser(req.user),
    delete: ({ req }) => isActiveAdminUser(req.user),
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'text', defaultValue: '' },
    { name: 'phone', type: 'text', defaultValue: '' },
    { name: 'company', type: 'text', defaultValue: '' },
    { name: 'service', type: 'text', defaultValue: '' },
    { name: 'message', type: 'textarea', required: true },
    { name: 'extraFields', type: 'json' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Resolved', value: 'resolved' },
        { label: 'Archived', value: 'archived' },
      ],
    },
    { name: 'notes', type: 'textarea', defaultValue: '' },
  ],
}
