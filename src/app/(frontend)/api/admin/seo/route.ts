import config from '@payload-config'
import { getPayload } from 'payload'
import { parsePageSeoMap } from '@/data/pageSeo'
import { requireActiveAdminRequest } from '@/src/lib/adminAuth'
import { getPageSeoMap } from '@/src/lib/pageSeo'
import { revalidatePageSeoRoutes } from '@/src/lib/revalidate'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const entries = await getPageSeoMap()
  return Response.json({ entries }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function PATCH(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as {
    entries?: unknown
  } | null

  if (!body || typeof body !== 'object' || !body.entries || typeof body.entries !== 'object') {
    return Response.json({ error: 'Invalid SEO entries payload.' }, { status: 400 })
  }

  const entries = parsePageSeoMap(body.entries)

  try {
    const payload = await getPayload({ config })
    await payload.updateGlobal({
      slug: 'page-seo',
      data: { entries },
      overrideAccess: true,
    })

    revalidatePageSeoRoutes(Object.keys(entries))

    return Response.json({
      entries,
      message: 'SEO metadata saved for all updated pages.',
    })
  } catch (err) {
    console.error('[api/admin/seo] Failed to save Page SEO global:', err)
    const detail = err instanceof Error ? err.message : String(err)
    const needsRestart =
      /not found|does not exist|relation .*page_seo/i.test(detail)
    return Response.json(
      {
        error: needsRestart
          ? 'The SEO metadata database table is not initialized yet. Please restart the server so Payload syncs the schema, then try saving again.'
          : `Could not save SEO metadata: ${detail}`,
      },
      { status: 500 },
    )
  }
}
