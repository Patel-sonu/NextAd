import {
  getSiteBranding,
  loadDefaultFaviconBuffer,
  parseFaviconDataUrl,
} from '@/src/lib/siteBranding'

export const dynamic = 'force-dynamic'

export async function GET() {
  const branding = await getSiteBranding()
  const parsed = branding.faviconData
    ? parseFaviconDataUrl(branding.faviconData, branding.faviconMimeType)
    : null

  if (parsed) {
    return new Response(new Uint8Array(parsed.buffer), {
      status: 200,
      headers: {
        'Content-Type': parsed.mimeType,
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
        'X-Favicon-Source': 'database',
      },
    })
  }

  try {
    const fallbackBuffer = await loadDefaultFaviconBuffer()
    return new Response(new Uint8Array(fallbackBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
        'X-Favicon-Source': 'fallback',
      },
    })
  } catch {
    return new Response(null, { status: 404 })
  }
}
