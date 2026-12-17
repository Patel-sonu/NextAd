import config from '@payload-config'
import { getPayload } from 'payload'
import {
  DEFAULT_CONTACT_FORM_SETTINGS,
  parseContactFormSettings,
  parseContactInquiry,
  type ContactFormSettings,
  type ContactInquiryRecord,
} from '@/data/contactForm'

export async function getContactFormSettings(): Promise<ContactFormSettings> {
  try {
    const payload = await getPayload({ config })
    const raw = await payload.findGlobal({
      slug: 'contact-form-config',
      depth: 0,
      overrideAccess: true,
    })
    return parseContactFormSettings(raw as unknown as Record<string, unknown>)
  } catch {
    return DEFAULT_CONTACT_FORM_SETTINGS
  }
}

export async function getAllContactInquiries(): Promise<ContactInquiryRecord[]> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'contact-inquiries',
      sort: '-createdAt',
      limit: 250,
      depth: 0,
      overrideAccess: true,
    })

    return result.docs.map((doc) =>
      parseContactInquiry(doc as unknown as Record<string, unknown>),
    )
  } catch {
    return []
  }
}
