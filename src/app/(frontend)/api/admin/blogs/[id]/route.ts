import config from '@payload-config'
import { getPayload } from 'payload'
import { parseCMSBlogPost } from '@/data/cmsBlog'
import { isActiveAdminUser } from '@/src/lib/security'

export const dynamic = 'force-dynamic'

export async function DELETE(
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
      collection: 'blog-posts',
      id,
      data: {
        deleted: true,
        status: 'deleted',
        published: false,
        scheduledAt: '',
        deletedAt: new Date().toISOString(),
      },
      overrideAccess: true,
    })
    .catch(() => null)

  if (!updated) {
    return Response.json({ error: 'Blog post not found.' }, { status: 404 })
  }

  return Response.json({
    doc: parseCMSBlogPost(updated as unknown as Record<string, unknown>),
    message: 'Blog moved to Deleted Blogs.',
  })
}
