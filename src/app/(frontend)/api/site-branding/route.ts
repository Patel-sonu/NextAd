import config from '@payload-config'
import { getPayload } from 'payload'
import { isActiveAdminUser } from '@/src/lib/security'
import {
  buildFaviconUrl,
  DEFAULT_SITE_NAME,
  DEFAULT_TAB_TITLE,
  getSiteBranding,
  parseFaviconDataUrl,
} from '@/src/lib/siteBranding'

export const dynamic = 'force-dynamic'

const MAX_FAVICON_BYTES = 512 * 1024 // 512 KB

export async function GET() {
  const branding = await getSiteBranding()
  return Response.json(
    {
      siteName: branding.siteName,
      tabTitle: branding.tabTitle,
      faviconMimeType: branding.faviconMimeType,
      faviconUpdatedAt: branding.faviconUpdatedAt,
      faviconUrl: branding.faviconUrl,
      hasDatabaseFavicon: Boolean(
        branding.faviconData &&
          parseFaviconDataUrl(branding.faviconData, branding.faviconMimeType),
      ),
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  )
}

async function handleSave(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!isActiveAdminUser(user)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null
  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const existing = await getSiteBranding()
  const siteName =
    typeof body.siteName === 'string' && body.siteName.trim()
      ? body.siteName.trim()
      : existing.siteName || DEFAULT_SITE_NAME
  const tabTitle =
    typeof body.tabTitle === 'string' && body.tabTitle.trim()
      ? body.tabTitle.trim()
      : existing.tabTitle || DEFAULT_TAB_TITLE

  let faviconData = existing.faviconData
  let faviconMimeType = existing.faviconMimeType
  let faviconUpdatedAt = existing.faviconUpdatedAt

  if (typeof body.faviconData === 'string') {
    const trimmed = body.faviconData.trim()
    if (!trimmed) {
      faviconData = ''
      faviconUpdatedAt = String(Date.now())
    } else {
      const parsed = parseFaviconDataUrl(trimmed)
      if (!parsed) {
        return Response.json(
          {
            error:
              'Invalid favicon data URL. Provide a base64-encoded PNG, ICO, SVG, WebP, or JPEG image.',
          },
          { status: 400 },
        )
      }
      if (parsed.buffer.length > MAX_FAVICON_BYTES) {
        return Response.json(
          { error: 'Favicon image must be 512 KB or smaller.' },
          { status: 400 },
        )
      }
      faviconData = trimmed
      faviconMimeType = parsed.mimeType
      faviconUpdatedAt = String(Date.now())
    }
  }

  await payload.updateGlobal({
    slug: 'site-branding',
    data: {
      siteName,
      tabTitle,
      faviconData,
      faviconMimeType,
      faviconUpdatedAt,
    },
    overrideAccess: true,
  })

  return Response.json({
    result: {
      siteName,
      tabTitle,
      faviconMimeType,
      faviconUpdatedAt,
      faviconUrl: buildFaviconUrl(faviconUpdatedAt),
      hasDatabaseFavicon: Boolean(faviconData),
    },
    message: 'Site branding saved to database.',
  })
}

export async function POST(request: Request) {
  return handleSave(request)
}

export async function PATCH(request: Request) {
  return handleSave(request)
}
