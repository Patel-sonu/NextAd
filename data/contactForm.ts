export type ContactCustomFieldType =
  | 'text'
  | 'email'
  | 'tel'
  | 'url'
  | 'number'
  | 'textarea'
  | 'select'

export interface ContactDropdownOption {
  id: string
  value: string
  label: string
  active: boolean
}

export interface ContactCustomField {
  id: string
  name: string
  label: string
  type: ContactCustomFieldType
  placeholder: string
  required: boolean
  options: string[]
  active: boolean
}

export interface SocialLinkItem {
  id: string
  label: string
  url: string
}

export interface ContactFormSettings {
  serviceFieldLabel: string
  serviceOptions: ContactDropdownOption[]
  customFields: ContactCustomField[]
  whatsappNumber: string
  founderWhatsappNumber: string
  contactPhone: string
  contactEmail: string
  addressDisplay: string
  mapsUrl: string
  openingHours: string
  linkedinUrl: string
  instagramUrl: string
  facebookUrl: string
  socialLinks: SocialLinkItem[]
}

export type ContactInquiryStatus = 'new' | 'contacted' | 'resolved' | 'archived'

export interface ContactInquiryExtraField {
  name: string
  label: string
  value: string
}

export interface ContactInquiryRecord {
  id: string | number
  name: string
  email: string
  phone: string
  company: string
  service: string
  message: string
  extraFields: ContactInquiryExtraField[]
  status: ContactInquiryStatus
  notes: string
  createdAt: string
  updatedAt: string
}

export const DEFAULT_SERVICE_OPTIONS: ContactDropdownOption[] = [
  {
    id: 'opt-seo',
    value: 'Search Engine Optimization (SEO)',
    label: 'Search Engine Optimization (SEO & Local Maps)',
    active: true,
  },
  {
    id: 'opt-google-ads',
    value: 'Google Ads Management',
    label: 'Google Ads Management (Search, Shopping, PMax)',
    active: true,
  },
  {
    id: 'opt-meta-ads',
    value: 'Meta Ads Management',
    label: 'Meta Ads Management (Instagram & Facebook)',
    active: true,
  },
  {
    id: 'opt-creative',
    value: 'Creative Content & Video',
    label: 'Creative Content & Direct-Response Hooks',
    active: true,
  },
  {
    id: 'opt-performance',
    value: 'Performance Marketing',
    label: 'Performance Marketing & CRO',
    active: true,
  },
  {
    id: 'opt-leadgen',
    value: 'Lead Generation',
    label: 'Lead Generation & Sales Pipelines',
    active: true,
  },
  {
    id: 'opt-full-strategy',
    value: 'Full Digital Growth Strategy',
    label: 'Full Digital Growth Strategy (All Channels)',
    active: true,
  },
]

export const DEFAULT_INQUIRY_WHATSAPP_NUMBER = '918922945148'

export const DEFAULT_CONTACT_FORM_SETTINGS: ContactFormSettings = {
  serviceFieldLabel: 'Primary Service Needed',
  serviceOptions: DEFAULT_SERVICE_OPTIONS,
  customFields: [],
  whatsappNumber: DEFAULT_INQUIRY_WHATSAPP_NUMBER,
  founderWhatsappNumber: '',
  contactPhone: '',
  contactEmail: '',
  addressDisplay: '',
  mapsUrl: '',
  openingHours: '',
  linkedinUrl: '',
  instagramUrl: '',
  facebookUrl: '',
  socialLinks: [],
}

export function sanitizeSocialUrl(value: unknown): string {
  const url = asString(value).trim()
  if (!url) return ''
  return /^https?:\/\//i.test(url) ? url : ''
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

export function makeFieldKey(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

export function parseContactFormSettings(
  raw: Record<string, unknown> | null | undefined,
): ContactFormSettings {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_CONTACT_FORM_SETTINGS,
      serviceOptions: DEFAULT_SERVICE_OPTIONS.map((o) => ({ ...o })),
      customFields: [],
      socialLinks: [],
    }
  }

  const serviceFieldLabel =
    asString(raw.serviceFieldLabel).trim() ||
    DEFAULT_CONTACT_FORM_SETTINGS.serviceFieldLabel

  let serviceOptions: ContactDropdownOption[] = DEFAULT_SERVICE_OPTIONS.map(
    (o) => ({ ...o }),
  )

  if (Array.isArray(raw.serviceOptions)) {
    const parsedOptions = raw.serviceOptions
      .map((item, idx) => {
        if (typeof item !== 'object' || item === null) return null
        const row = item as Record<string, unknown>
        const label = asString(row.label).trim()
        const value = asString(row.value).trim() || label
        if (!label && !value) return null
        return {
          id: asString(row.id).trim() || `opt-${idx + 1}`,
          value,
          label: label || value,
          active: row.active !== false,
        }
      })
      .filter((item): item is ContactDropdownOption => Boolean(item))

    if (parsedOptions.length > 0 || raw.serviceOptionsInitialized === true) {
      serviceOptions = parsedOptions
    }
  }

  const allowedTypes = new Set<ContactCustomFieldType>([
    'text',
    'email',
    'tel',
    'url',
    'number',
    'textarea',
    'select',
  ])

  const customFields: ContactCustomField[] = Array.isArray(raw.customFields)
    ? raw.customFields
        .map((item, idx) => {
          if (typeof item !== 'object' || item === null) return null
          const row = item as Record<string, unknown>
          const label = asString(row.label).trim()
          const name = makeFieldKey(asString(row.name) || label)
          if (!label || !name) return null
          const rawType = asString(row.type) as ContactCustomFieldType
          const type: ContactCustomFieldType = allowedTypes.has(rawType)
            ? rawType
            : 'text'
          const options = Array.isArray(row.options)
            ? row.options
                .filter((opt): opt is string => typeof opt === 'string')
                .map((opt) => opt.trim())
                .filter(Boolean)
            : []
          return {
            id: asString(row.id).trim() || `field-${idx + 1}`,
            name,
            label,
            type,
            placeholder: asString(row.placeholder),
            required: row.required === true,
            options,
            active: row.active !== false,
          }
        })
        .filter((item): item is ContactCustomField => Boolean(item))
    : []

  const socialLinks: SocialLinkItem[] = Array.isArray(raw.socialLinks)
    ? raw.socialLinks
        .map((item, idx) => {
          if (typeof item !== 'object' || item === null) return null
          const row = item as Record<string, unknown>
          const label = asString(row.label).trim()
          const url = sanitizeSocialUrl(row.url)
          if (!label || !url) return null
          return {
            id: asString(row.id).trim() || `social-${idx + 1}`,
            label,
            url,
          }
        })
        .filter((item): item is SocialLinkItem => Boolean(item))
    : []

  return {
    serviceFieldLabel,
    serviceOptions,
    customFields,
    whatsappNumber:
      asString(raw.whatsappNumber).replace(/\D/g, '') ||
      DEFAULT_INQUIRY_WHATSAPP_NUMBER,
    founderWhatsappNumber: asString(raw.founderWhatsappNumber).replace(/\D/g, ''),
    contactPhone: asString(raw.contactPhone).trim(),
    contactEmail: asString(raw.contactEmail).trim(),
    addressDisplay: asString(raw.addressDisplay).trim(),
    mapsUrl: asString(raw.mapsUrl).trim(),
    openingHours: asString(raw.openingHours).trim(),
    linkedinUrl: sanitizeSocialUrl(raw.linkedinUrl),
    instagramUrl: sanitizeSocialUrl(raw.instagramUrl),
    facebookUrl: sanitizeSocialUrl(raw.facebookUrl),
    socialLinks,
  }
}

export function parseContactInquiry(
  doc: Record<string, unknown>,
): ContactInquiryRecord {
  const rawStatus = asString(doc.status)
  const status: ContactInquiryStatus =
    rawStatus === 'contacted' ||
    rawStatus === 'resolved' ||
    rawStatus === 'archived'
      ? rawStatus
      : 'new'

  const extraFields: ContactInquiryExtraField[] = Array.isArray(doc.extraFields)
    ? doc.extraFields
        .map((item) => {
          if (typeof item !== 'object' || item === null) return null
          const row = item as Record<string, unknown>
          const label = asString(row.label).trim()
          const name = asString(row.name).trim() || label
          const value = asString(row.value).trim()
          if (!label && !value) return null
          return { name, label: label || name, value }
        })
        .filter((item): item is ContactInquiryExtraField => Boolean(item))
    : []

  return {
    id: (doc.id as string | number) ?? '',
    name: asString(doc.name),
    email: asString(doc.email),
    phone: asString(doc.phone),
    company: asString(doc.company),
    service: asString(doc.service),
    message: asString(doc.message),
    extraFields,
    status,
    notes: asString(doc.notes),
    createdAt: asString(doc.createdAt),
    updatedAt: asString(doc.updatedAt),
  }
}
