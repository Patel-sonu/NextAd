import config from '@payload-config'
import { getPayload } from 'payload'
import { parseCMSBlogPost } from '@/data/cmsBlog'
import { buildDeleteErrorResponse } from '@/src/lib/dbErrors'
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
  const url = new URL(request.url)
  const permanent = url.searchParams.get('permanent') === 'true'

  if (permanent) {
    const existing = (await payload
      .findByID({
        collection: 'blog-posts',
        id,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null)) as unknown as Record<string, unknown> | null

    if (!existing) {
      return Response.json({ error: 'Blog post not found.' }, { status: 404 })
    }

    if (existing.deleted !== true && existing.status !== 'deleted') {
      return Response.json(
        {
          error:
            'Move this blog to Deleted Blogs first before permanently deleting it.',
        },
        { status: 400 },
      )
    }

    try {
      await payload.delete({
        collection: 'blog-posts',
        id,
        overrideAccess: true,
      })
      return Response.json({
        deletedId: id,
        permanent: true,
        message: 'Blog permanently deleted from the database.',
      })
    } catch (error) {
      return buildDeleteErrorResponse(error, 'blog post')
    }
  }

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
