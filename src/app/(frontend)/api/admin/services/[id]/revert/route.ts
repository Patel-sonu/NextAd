import config from '@payload-config'
import { getPayload } from 'payload'
import { parseCMSService } from '@/data/cmsService'
import { isActiveAdminUser } from '@/src/lib/security'

export const dynamic = 'force-dynamic'

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!isActiveAdminUser(user)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  const updated = await payload
    .update({
      collection: 'services',
      id,
      data: {
        deleted: false,
        status: 'unpublished',
        published: false,
        deletedAt: '',
      },
      overrideAccess: true,
    })
    .catch(() => null)

  if (!updated) {
    return Response.json({ error: 'Service not found.' }, { status: 404 })
  }

  return Response.json({
    doc: parseCMSService(updated as unknown as Record<string, unknown>),
    message: 'Service revoked to Unpublished Services.',
  })
}
