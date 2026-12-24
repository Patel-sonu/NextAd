import { cache } from 'react'
import config from '@payload-config'
import { getPayload } from 'payload'
import {
  DEFAULT_CONTACT_FORM_SETTINGS,
  parseContactFormSettings,
  parseContactInquiry,
  type ContactFormSettings,
  type ContactInquiryRecord,
  type SocialLinkItem,
} from '@/data/contactForm'

export interface PublicContactDetails {
  email: string
  phoneDisplay: string
  phoneHref: string
  whatsappNumber: string
  addressDisplay: string
  mapsUrl: string
  openingHours: string
  social: {
    linkedin: string
    instagram: string
    facebook: string
    extraLinks: SocialLinkItem[]
  }
}

export const getContactFormSettings = cache(
  async (): Promise<ContactFormSettings> => {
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
  },
)

export const getPublicContactDetails = cache(
  async (): Promise<PublicContactDetails> => {
    const settings = await getContactFormSettings()
    const email = settings.contactEmail || ''
    const phoneDisplay = settings.contactPhone || ''
    const phoneDigits = phoneDisplay.replace(/[^\d+]/g, '')
    const phoneHref = phoneDigits ? `tel:${phoneDigits}` : ''
    const whatsappNumber = (settings.whatsappNumber || '').replace(/\D/g, '')
    const addressDisplay = settings.addressDisplay || ''
    const mapsUrl =
      settings.mapsUrl ||
      (addressDisplay
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressDisplay)}`
        : '')

    return {
      email,
      phoneDisplay,
      phoneHref,
      whatsappNumber,
      addressDisplay,
      mapsUrl,
      openingHours: settings.openingHours || '',
      social: {
        linkedin: settings.linkedinUrl || '',
        instagram: settings.instagramUrl || '',
        facebook: settings.facebookUrl || '',
        extraLinks: settings.socialLinks.filter((item) => item.label && item.url),
      },
    }
  },
)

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
