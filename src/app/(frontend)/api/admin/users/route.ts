import config from '@payload-config'
import { getPayload } from 'payload'
import { requireActiveAdminRequest } from '@/src/lib/adminAuth'
import {
  getAllAdminUsersList,
  makeAuthorSlug,
  serializeAdminUser,
  type AdminUserRecord,
} from '@/src/lib/authors'

export type { AdminUserRecord }

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const users = await getAllAdminUsersList()

  return Response.json({ users }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as {
    name?: string
    email?: string
    password?: string
    role?: string
    active?: boolean
    designation?: string
    avatar?: string
    bio?: string
    linkedin?: string
    instagram?: string
    facebook?: string
  } | null

  const name = body?.name?.trim() ?? ''
  const email = body?.email?.trim().toLowerCase() ?? ''
  const password = body?.password ?? ''
  const role = body?.role === 'admin' ? 'admin' : 'user'
  const active = body?.active !== false
  const designation = body?.designation?.trim() ?? ''
  const avatar = body?.avatar?.trim() ?? ''
  const bio = body?.bio?.trim() ?? ''
  const linkedin = body?.linkedin?.trim() ?? ''
  const instagram = body?.instagram?.trim() ?? ''
  const facebook = body?.facebook?.trim() ?? ''

  if (!email || !password) {
    return Response.json(
      { error: 'Email and password are required.' },
      { status: 400 },
    )
  }
  if (password.length < 6) {
    return Response.json(
      { error: 'Password must be at least 6 characters long.' },
      { status: 400 },
    )
  }

  const payload = await getPayload({ config })
  const existing = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (existing.totalDocs > 0) {
    return Response.json(
      { error: 'A user with this email already exists.' },
      { status: 409 },
    )
  }

  // Payload auth: true automatically salts and hashes the password before storing in DB.
  const created = await payload.create({
    collection: 'users',
    data: {
      name,
      email,
      password,
      role,
      active,
      status: active ? 'active' : 'inactive',
      designation,
      avatar,
      bio,
      linkedin,
      instagram,
      facebook,
    },
    overrideAccess: true,
  })

  const profileSlug = makeAuthorSlug(
    name || email.split('@')[0],
    created.id,
  )

  const withSlug = await payload
    .update({
      collection: 'users',
      id: created.id,
      data: { profileSlug },
      overrideAccess: true,
    })
    .catch(() => created)

  return Response.json(
    {
      user: serializeAdminUser(withSlug as unknown as Record<string, unknown>),
      message: 'User created with hashed password & public profile.',
    },
    { status: 201 },
  )
}
