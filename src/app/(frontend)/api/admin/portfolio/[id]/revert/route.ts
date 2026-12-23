import config from '@payload-config'
import { getPayload } from 'payload'
import { parseCMSPortfolioItem } from '@/data/cmsPortfolio'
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
      collection: 'portfolio',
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
    return Response.json({ error: 'Portfolio project not found.' }, { status: 404 })
  }

  return Response.json({
    doc: parseCMSPortfolioItem(updated as unknown as Record<string, unknown>),
    message: 'Project revoked to Unpublished Portfolio.',
  })
}
