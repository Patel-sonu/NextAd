import config from '@payload-config'
import { getPayload } from 'payload'
import {
  makeFieldKey,
  parseContactFormSettings,
  sanitizeSocialUrl,
  type ContactCustomFieldType,
} from '@/data/contactForm'
import { requireActiveAdminRequest } from '@/src/lib/adminAuth'
import { getContactFormSettings } from '@/src/lib/inquiries'
import { revalidateContactFormRoutes } from '@/src/lib/revalidate'

export const dynamic = 'force-dynamic'

const VALID_FIELD_TYPES = new Set<ContactCustomFieldType>([
  'text',
  'email',
  'tel',
  'url',
  'number',
  'textarea',
  'select',
])

export async function GET(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const settings = await getContactFormSettings()
  return Response.json({ settings }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function PATCH(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as {
    serviceFieldLabel?: string
    whatsappNumber?: string
    founderWhatsappNumber?: string
    contactPhone?: string
    contactEmail?: string
    addressDisplay?: string
    mapsUrl?: string
    openingHours?: string
    linkedinUrl?: string
    instagramUrl?: string
    facebookUrl?: string
    socialLinks?: {
      id?: string
      label?: string
      url?: string
    }[]
    serviceOptions?: {
      id?: string
      value?: string
      label?: string
      active?: boolean
    }[]
    customFields?: {
      id?: string
      name?: string
      label?: string
      type?: string
      placeholder?: string
      required?: boolean
      options?: string[]
      active?: boolean
    }[]
  } | null

  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const current = await getContactFormSettings()

  const serviceFieldLabel =
    typeof body.serviceFieldLabel === 'string' && body.serviceFieldLabel.trim()
      ? body.serviceFieldLabel.trim()
      : current.serviceFieldLabel

  const whatsappNumber =
    typeof body.whatsappNumber === 'string'
      ? body.whatsappNumber.replace(/\D/g, '')
      : current.whatsappNumber

  const founderWhatsappNumber =
    typeof body.founderWhatsappNumber === 'string'
      ? body.founderWhatsappNumber.replace(/\D/g, '')
      : current.founderWhatsappNumber

  const contactPhone =
    typeof body.contactPhone === 'string'
      ? body.contactPhone.trim()
      : current.contactPhone

  const contactEmail =
    typeof body.contactEmail === 'string'
      ? body.contactEmail.trim()
      : current.contactEmail

  const addressDisplay =
    typeof body.addressDisplay === 'string'
      ? body.addressDisplay.trim()
      : current.addressDisplay

  const mapsUrl =
    typeof body.mapsUrl === 'string'
      ? sanitizeSocialUrl(body.mapsUrl)
      : current.mapsUrl

  const openingHours =
    typeof body.openingHours === 'string'
      ? body.openingHours.trim()
      : current.openingHours

  const linkedinUrl =
    typeof body.linkedinUrl === 'string'
      ? sanitizeSocialUrl(body.linkedinUrl)
      : current.linkedinUrl

  const instagramUrl =
    typeof body.instagramUrl === 'string'
      ? sanitizeSocialUrl(body.instagramUrl)
      : current.instagramUrl

  const facebookUrl =
    typeof body.facebookUrl === 'string'
      ? sanitizeSocialUrl(body.facebookUrl)
      : current.facebookUrl

  const socialLinks = Array.isArray(body.socialLinks)
    ? body.socialLinks
        .map((item, idx) => {
          const label = typeof item?.label === 'string' ? item.label.trim() : ''
          const url = sanitizeSocialUrl(item?.url)
          if (!label || !url) return null
          return {
            id:
              typeof item?.id === 'string' && item.id.trim()
                ? item.id.trim()
                : `social-${Date.now()}-${idx}`,
            label,
            url,
          }
        })
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
    : current.socialLinks

  const serviceOptions = Array.isArray(body.serviceOptions)
    ? body.serviceOptions
        .map((opt, idx) => {
          const label = typeof opt?.label === 'string' ? opt.label.trim() : ''
          const value =
            typeof opt?.value === 'string' && opt.value.trim()
              ? opt.value.trim()
              : label
          if (!label && !value) return null
          return {
            id:
              typeof opt?.id === 'string' && opt.id.trim()
                ? opt.id.trim()
                : `opt-${Date.now()}-${idx}`,
            value,
            label: label || value,
            active: opt?.active !== false,
          }
        })
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
    : current.serviceOptions

  const customFields = Array.isArray(body.customFields)
    ? body.customFields
        .map((field, idx) => {
          const label = typeof field?.label === 'string' ? field.label.trim() : ''
          const name = makeFieldKey(
            (typeof field?.name === 'string' ? field.name : '') || label,
          )
          if (!label || !name) return null
          const rawType = (typeof field?.type === 'string'
            ? field.type
            : 'text') as ContactCustomFieldType
          const type: ContactCustomFieldType = VALID_FIELD_TYPES.has(rawType)
            ? rawType
            : 'text'
          const options = Array.isArray(field?.options)
            ? field.options
                .filter((opt): opt is string => typeof opt === 'string')
                .map((opt) => opt.trim())
                .filter(Boolean)
            : []
          return {
            id:
              typeof field?.id === 'string' && field.id.trim()
                ? field.id.trim()
                : `field-${Date.now()}-${idx}`,
            name,
            label,
            type,
            placeholder:
              typeof field?.placeholder === 'string' ? field.placeholder : '',
            required: field?.required === true,
            options,
            active: field?.active !== false,
          }
        })
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
    : current.customFields

  const payload = await getPayload({ config })
  const updated = await payload.updateGlobal({
    slug: 'contact-form-config',
    data: {
      serviceFieldLabel,
      serviceOptions,
      serviceOptionsInitialized: true,
      customFields,
      whatsappNumber,
      founderWhatsappNumber,
      contactPhone,
      contactEmail,
      addressDisplay,
      mapsUrl,
      openingHours,
      linkedinUrl,
      instagramUrl,
      facebookUrl,
      socialLinks,
    },
    overrideAccess: true,
  })

  revalidateContactFormRoutes()

  return Response.json({
    settings: parseContactFormSettings(updated as unknown as Record<string, unknown>),
    message: 'Contact details & form options updated.',
  })
}
