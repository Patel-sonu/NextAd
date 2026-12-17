import config from '@payload-config'
import { getPayload } from 'payload'
import { requireActiveAdminRequest } from '@/src/lib/adminAuth'

export const dynamic = 'force-dynamic'

export async function PATCH(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as {
    orderedIds?: Array<string | number>
  } | null

  const orderedIds = Array.isArray(body?.orderedIds) ? body.orderedIds : []
  if (orderedIds.length === 0) {
    return Response.json(
      { error: 'orderedIds array is required.' },
      { status: 400 },
    )
  }

  const payload = await getPayload({ config })

  await Promise.all(
    orderedIds.map((id, index) =>
      payload
        .update({
          collection: 'services',
          id,
          data: { sortOrder: index + 1 },
          overrideAccess: true,
        })
        .catch(() => null),
    ),
  )

  return Response.json({
    success: true,
    message: 'Services display order updated.',
  })
}
