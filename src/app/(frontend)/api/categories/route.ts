import config from '@payload-config'
import { getPayload } from 'payload'
import {
  groupActiveCategories,
  makeBlogSlug,
  parseCMSBlogCategory,
} from '@/data/cmsBlog'
import {
  ensureDefaultCategoriesSeeded,
  getAllAdminBlogCategories,
} from '@/src/lib/blogPosts'
import { requireActiveAdminRequest } from '@/src/lib/adminAuth'
import { isActiveAdminUser } from '@/src/lib/security'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const wantsDeleted = searchParams.get('includeDeleted') === '1'
  const verifiedAdmin = wantsDeleted
    ? await requireActiveAdminRequest(request)
    : null
  const categories = await getAllAdminBlogCategories()
  const active = categories.filter((c) => !c.deleted && c.status !== 'deleted')

  if (verifiedAdmin) {
    return Response.json(
      {
        categories,
        categoryGroups: groupActiveCategories(active),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  }

  return Response.json(
    {
      categoryGroups: groupActiveCategories(active),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function POST(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!isActiveAdminUser(user)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await ensureDefaultCategoriesSeeded(payload)

  const body = (await request.json().catch(() => null)) as {
    name?: string
    group?: string
  } | null
  const name = body?.name?.trim() ?? ''
  const group = body?.group?.trim() ?? ''

  if (!name || !group) {
    return Response.json(
      { error: 'Category name and group are required.' },
      { status: 400 },
    )
  }

  const baseSlug = makeBlogSlug(name) || `category-${Date.now()}`
  const existingBySlug = await payload.find({
    collection: 'blog-categories',
    where: { slug: { equals: baseSlug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  let createdDoc: Record<string, unknown>
  if (existingBySlug.docs[0]) {
    const existing = parseCMSBlogCategory(
      existingBySlug.docs[0] as unknown as Record<string, unknown>,
    )
    if (!existing.deleted) {
      return Response.json(
        { error: 'A category with this name already exists.' },
        { status: 409 },
      )
    }
    createdDoc = (await payload.update({
      collection: 'blog-categories',
      id: existing.id,
      data: {
        name,
        group,
        status: 'active',
        deleted: false,
        deletedAt: '',
      },
      overrideAccess: true,
    })) as unknown as Record<string, unknown>
  } else {
    createdDoc = (await payload.create({
      collection: 'blog-categories',
      data: {
        name,
        slug: baseSlug,
        group,
        status: 'active',
        deleted: false,
        deletedAt: '',
      },
      overrideAccess: true,
    })) as unknown as Record<string, unknown>
  }

  const all = await getAllAdminBlogCategories()
  const active = all.filter((c) => !c.deleted && c.status !== 'deleted')

  return Response.json(
    {
      category: parseCMSBlogCategory(createdDoc),
      categories: all,
      categoryGroups: groupActiveCategories(active),
      message: 'Category added successfully.',
    },
    { status: 201 },
  )
}
