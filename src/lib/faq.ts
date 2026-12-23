import { cache } from 'react'
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import {
  faqItems as defaultFaqItems,
  type FaqCategory,
  type FaqItem,
} from '@/data/faq'

export const FAQ_CATEGORIES: FaqCategory[] = [
  'General',
  'SEO',
  'Google Ads',
  'Meta & Social',
  'Creative',
  'Process & Reporting',
]

const VALID_CATEGORIES = new Set<FaqCategory>(FAQ_CATEGORIES)

let faqSeedChecked = false

export function parseFaqItems(raw: unknown): FaqItem[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((entry, idx) => {
      if (!entry || typeof entry !== 'object') return null
      const row = entry as Record<string, unknown>
      const question =
        typeof row.question === 'string' ? row.question.trim() : ''
      const answer = typeof row.answer === 'string' ? row.answer.trim() : ''
      if (!question || !answer) return null

      const rawCategory =
        typeof row.category === 'string' ? (row.category.trim() as FaqCategory) : 'General'
      const category: FaqCategory = VALID_CATEGORIES.has(rawCategory)
        ? rawCategory
        : 'General'

      const id =
        typeof row.id === 'string' && row.id.trim()
          ? row.id.trim()
          : question
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '')
              .slice(0, 60) || `faq-${idx + 1}`

      const links = Array.isArray(row.links)
        ? row.links
            .map((lnk) => {
              if (!lnk || typeof lnk !== 'object') return null
              const l = lnk as Record<string, unknown>
              const label = typeof l.label === 'string' ? l.label.trim() : ''
              const href = typeof l.href === 'string' ? l.href.trim() : ''
              if (!label || !href) return null
              if (!href.startsWith('/') && !href.startsWith('https://') && !href.startsWith('http://')) {
                return null
              }
              return { label, href }
            })
            .filter((lnk): lnk is { label: string; href: string } => Boolean(lnk))
        : []

      return links.length > 0
        ? { id, category, question, answer, links }
        : { id, category, question, answer }
    })
    .filter((item): item is FaqItem => Boolean(item))
}

export function getActiveFaqCategories(items: FaqItem[]): FaqCategory[] {
  return FAQ_CATEGORIES.filter((cat) => items.some((i) => i.category === cat))
}

async function ensureDefaultFaqSeeded(payload: Payload): Promise<void> {
  if (faqSeedChecked) return
  try {
    const existing = (await payload.findGlobal({
      slug: 'faq-content',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    if (Array.isArray(existing?.items) && existing.items.length > 0) {
      faqSeedChecked = true
      return
    }

    const siteState = (await payload.findGlobal({
      slug: 'site-state',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    if (siteState?.defaultFaqSeeded) {
      faqSeedChecked = true
      return
    }

    await payload.updateGlobal({
      slug: 'faq-content',
      data: { items: defaultFaqItems },
      overrideAccess: true,
    })

    await payload.updateGlobal({
      slug: 'site-state',
      data: { defaultFaqSeeded: true },
      overrideAccess: true,
    })
    faqSeedChecked = true
  } catch {
    // Gracefully fall back if DB tables aren't ready yet.
  }
}

export const getFaqItems = cache(async (): Promise<FaqItem[]> => {
  try {
    const payload = await getPayload({ config })
    await ensureDefaultFaqSeeded(payload)

    const doc = (await payload.findGlobal({
      slug: 'faq-content',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    if (Array.isArray(doc?.items)) {
      const parsed = parseFaqItems(doc.items)
      return parsed.length > 0 ? parsed : defaultFaqItems
    }
    return defaultFaqItems
  } catch {
    return defaultFaqItems
  }
})
