import config from '@payload-config'
import { getPayload } from 'payload'
import {
  groupActiveCategories,
  makeBlogSlug,
  parseCMSBlogCategory,
} from '@/data/cmsBlog'
import { getAllAdminBlogCategories } from '@/src/lib/blogPosts'
import { isActiveAdminUser } from '@/src/lib/security'

export const dynamic = 'force-dynamic'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!isActiveAdminUser(user)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  const existingRaw = await payload
    .findByID({
      collection: 'blog-categories',
      id,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)

  if (!existingRaw) {
    return Response.json({ error: 'Category not found.' }, { status: 404 })
  }

  const prev = parseCMSBlogCategory(existingRaw as unknown as Record<string, unknown>)
  const body = (await request.json().catch(() => null)) as {
    name?: string
    group?: string
    action?: 'restore'
  } | null

  if (body?.action === 'restore') {
    const restored = await payload.update({
      collection: 'blog-categories',
      id,
      data: {
        status: 'active',
        deleted: false,
        deletedAt: '',
      },
      overrideAccess: true,
    })

    const all = await getAllAdminBlogCategories()
    const active = all.filter((c) => !c.deleted && c.status !== 'deleted')

    return Response.json({
      category: parseCMSBlogCategory(restored as unknown as Record<string, unknown>),
      categories: all,
      categoryGroups: groupActiveCategories(active),
      message: 'Category restored successfully.',
    })
  }

  const nextName = body?.name?.trim() || prev.name
  const nextGroup = body?.group?.trim() || prev.group
  const nextSlug = makeBlogSlug(nextName) || prev.slug

  const updated = await payload.update({
    collection: 'blog-categories',
    id,
    data: {
      name: nextName,
      group: nextGroup,
      slug: nextSlug,
    },
    overrideAccess: true,
  })

  // Keep existing blog posts aligned if a category was renamed or moved.
  if (prev.name !== nextName || prev.group !== nextGroup) {
    const affected = await payload.find({
      collection: 'blog-posts',
      where: { subcategory: { equals: prev.name } },
      limit: 200,
      depth: 0,
      overrideAccess: true,
    })
    for (const postDoc of affected.docs) {
      await payload.update({
        collection: 'blog-posts',
        id: postDoc.id,
        data: {
          subcategory: nextName,
          categoryGroup: nextGroup,
        },
        overrideAccess: true,
      })
    }
  }

  const all = await getAllAdminBlogCategories()
  const active = all.filter((c) => !c.deleted && c.status !== 'deleted')

  return Response.json({
    category: parseCMSBlogCategory(updated as unknown as Record<string, unknown>),
    categories: all,
    categoryGroups: groupActiveCategories(active),
    message: 'Category updated successfully.',
  })
}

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
      collection: 'blog-categories',
      id,
      data: {
        status: 'deleted',
        deleted: true,
        deletedAt: new Date().toISOString(),
      },
      overrideAccess: true,
    })
    .catch(() => null)

  if (!updated) {
    return Response.json({ error: 'Category not found.' }, { status: 404 })
  }

  const all = await getAllAdminBlogCategories()
  const active = all.filter((c) => !c.deleted && c.status !== 'deleted')

  return Response.json({
    category: parseCMSBlogCategory(updated as unknown as Record<string, unknown>),
    categories: all,
    categoryGroups: groupActiveCategories(active),
    message: 'Category moved to deleted.',
  })
}
