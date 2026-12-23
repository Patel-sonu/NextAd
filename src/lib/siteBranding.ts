import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { cache } from 'react'
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

export const DEFAULT_SITE_NAME = 'NextAd'
export const DEFAULT_TAB_TITLE = 'NextAd — Grow Beyond Limits'
export const DEFAULT_FAVICON_MIME_TYPE = 'image/png'

const ALLOWED_FAVICON_MIME_TYPES = new Set([
  'image/png',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'image/svg+xml',
  'image/webp',
  'image/jpeg',
])

export interface SiteBrandingData {
  siteName: string
  tabTitle: string
  faviconData: string
  faviconMimeType: string
  faviconUpdatedAt: string
  faviconUrl: string
}

export const DEFAULT_SITE_BRANDING: SiteBrandingData = {
  siteName: DEFAULT_SITE_NAME,
  tabTitle: DEFAULT_TAB_TITLE,
  faviconData: '',
  faviconMimeType: DEFAULT_FAVICON_MIME_TYPE,
  faviconUpdatedAt: '',
  faviconUrl: '/api/favicon',
}

export function normalizeFaviconMimeType(raw?: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_FAVICON_MIME_TYPE
  const cleaned = raw.trim().toLowerCase()
  return ALLOWED_FAVICON_MIME_TYPES.has(cleaned)
    ? cleaned
    : DEFAULT_FAVICON_MIME_TYPE
}

export function buildFaviconUrl(updatedAt?: string): string {
  const version = typeof updatedAt === 'string' ? updatedAt.trim() : ''
  return version
    ? `/api/favicon?v=${encodeURIComponent(version)}`
    : '/api/favicon'
}

export function parseFaviconDataUrl(
  raw: string,
  fallbackMimeType = DEFAULT_FAVICON_MIME_TYPE,
): { buffer: Buffer; mimeType: string } | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  const match = /^data:([^;,]+);base64,([\s\S]+)$/.exec(trimmed)
  if (!match) return null

  const mimeType = match[1].trim().toLowerCase()
  if (!ALLOWED_FAVICON_MIME_TYPES.has(mimeType)) {
    return null
  }

  try {
    const buffer = Buffer.from(match[2], 'base64')
    if (buffer.length === 0) return null
    return {
      buffer,
      mimeType: mimeType || normalizeFaviconMimeType(fallbackMimeType),
    }
  } catch {
    return null
  }
}

let brandingSeedChecked = false

export async function loadDefaultFaviconBuffer(): Promise<Buffer> {
  const filePath = path.join(process.cwd(), 'public', 'images', 'nextad-favicon.png')
  return readFile(filePath)
}

async function ensureDefaultBrandingSeeded(payload: Payload): Promise<void> {
  if (brandingSeedChecked) return
  try {
    const existing = (await payload.findGlobal({
      slug: 'site-branding',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    const hasExistingFavicon =
      typeof existing?.faviconData === 'string' &&
      existing.faviconData.trim().length > 0

    if (hasExistingFavicon) {
      brandingSeedChecked = true
      return
    }

    const siteState = (await payload.findGlobal({
      slug: 'site-state',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    if (siteState?.defaultBrandingSeeded) {
      brandingSeedChecked = true
      return
    }

    const defaultBuffer = await loadDefaultFaviconBuffer()
    const faviconData = `data:${DEFAULT_FAVICON_MIME_TYPE};base64,${defaultBuffer.toString('base64')}`

    await payload.updateGlobal({
      slug: 'site-branding',
      data: {
        siteName:
          typeof existing?.siteName === 'string' && existing.siteName.trim()
            ? existing.siteName.trim()
            : DEFAULT_SITE_NAME,
        tabTitle:
          typeof existing?.tabTitle === 'string' && existing.tabTitle.trim()
            ? existing.tabTitle.trim()
            : DEFAULT_TAB_TITLE,
        faviconData,
        faviconMimeType: DEFAULT_FAVICON_MIME_TYPE,
        faviconUpdatedAt: String(Date.now()),
      },
      overrideAccess: true,
    })

    await payload.updateGlobal({
      slug: 'site-state',
      data: { defaultBrandingSeeded: true },
      overrideAccess: true,
    })

    brandingSeedChecked = true
  } catch {
    // Allow fallback rendering cleanly if DB tables aren't ready yet.
  }
}

export const getSiteBranding = cache(async (): Promise<SiteBrandingData> => {
  try {
    const payload = await getPayload({ config })
    await ensureDefaultBrandingSeeded(payload)

    const doc = (await payload.findGlobal({
      slug: 'site-branding',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    const siteName =
      typeof doc?.siteName === 'string' && doc.siteName.trim()
        ? doc.siteName.trim()
        : DEFAULT_SITE_NAME
    const tabTitle =
      typeof doc?.tabTitle === 'string' && doc.tabTitle.trim()
        ? doc.tabTitle.trim()
        : DEFAULT_TAB_TITLE
    const faviconData =
      typeof doc?.faviconData === 'string' ? doc.faviconData.trim() : ''
    const faviconMimeType = normalizeFaviconMimeType(doc?.faviconMimeType)
    const faviconUpdatedAt =
      typeof doc?.faviconUpdatedAt === 'string'
        ? doc.faviconUpdatedAt.trim()
        : ''

    return {
      siteName,
      tabTitle,
      faviconData,
      faviconMimeType,
      faviconUpdatedAt,
      faviconUrl: buildFaviconUrl(faviconUpdatedAt),
    }
  } catch {
    return DEFAULT_SITE_BRANDING
  }
})
