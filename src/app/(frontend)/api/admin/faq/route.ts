import config from '@payload-config'
import { getPayload } from 'payload'
import { requireActiveAdminRequest } from '@/src/lib/adminAuth'
import { getFaqItems, parseFaqItems } from '@/src/lib/faq'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const items = await getFaqItems()
  return Response.json({ items }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function PATCH(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as {
    items?: unknown
  } | null

  if (!body || !Array.isArray(body.items)) {
    return Response.json(
      { error: 'Please provide a valid list of FAQ items.' },
      { status: 400 },
    )
  }

  const parsed = parseFaqItems(body.items)
  const payload = await getPayload({ config })

  await payload.updateGlobal({
    slug: 'faq-content',
    data: { items: parsed },
    overrideAccess: true,
  })

  await payload.updateGlobal({
    slug: 'site-state',
    data: { defaultFaqSeeded: true },
    overrideAccess: true,
  })

  return Response.json({
    items: parsed,
    message: 'FAQs updated successfully.',
  })
}
