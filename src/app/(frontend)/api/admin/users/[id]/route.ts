import config from '@payload-config'
import { getPayload } from 'payload'
import { requireActiveAdminRequest } from '@/src/lib/adminAuth'
import { makeAuthorSlug, serializeAdminUser } from '@/src/lib/authors'
import { resolveUserRole } from '@/src/lib/security'

export const dynamic = 'force-dynamic'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  const payload = await getPayload({ config })

  const existing = await payload
    .findByID({
      collection: 'users',
      id,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)

  if (!existing) {
    return Response.json({ error: 'User not found.' }, { status: 404 })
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

  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const currentDoc = existing as unknown as Record<string, unknown>
  const nextActive =
    typeof body.active === 'boolean'
      ? body.active
      : currentDoc.active !== false && currentDoc.status !== 'inactive'
  const nextRole =
    body.role === 'admin' || body.role === 'user'
      ? body.role
      : resolveUserRole(currentDoc.role)

  // Prevent an admin from accidentally locking out their own currently signed-in session.
  if (
    String(id) === verified.session.sub &&
    (!nextActive || nextRole !== 'admin')
  ) {
    return Response.json(
      { error: 'You cannot deactivate or demote your own active admin session.' },
      { status: 400 },
    )
  }

  const nextName =
    typeof body.name === 'string'
      ? body.name.trim()
      : typeof currentDoc.name === 'string'
        ? currentDoc.name
        : ''

  const nextEmail =
    typeof body.email === 'string' && body.email.trim()
      ? body.email.trim().toLowerCase()
      : typeof currentDoc.email === 'string'
        ? currentDoc.email
        : ''

  const existingSlug =
    typeof currentDoc.profileSlug === 'string' ? currentDoc.profileSlug.trim() : ''

  const updateData: Record<string, unknown> = {
    name: nextName,
    email: nextEmail,
    role: nextRole,
    active: nextActive,
    status: nextActive ? 'active' : 'inactive',
    profileSlug:
      existingSlug ||
      makeAuthorSlug(nextName || nextEmail.split('@')[0], id),
    designation:
      typeof body.designation === 'string'
        ? body.designation.trim()
        : typeof currentDoc.designation === 'string'
          ? currentDoc.designation
          : '',
    avatar:
      typeof body.avatar === 'string'
        ? body.avatar.trim()
        : typeof currentDoc.avatar === 'string'
          ? currentDoc.avatar
          : '',
    bio:
      typeof body.bio === 'string'
        ? body.bio.trim()
        : typeof currentDoc.bio === 'string'
          ? currentDoc.bio
          : '',
    linkedin:
      typeof body.linkedin === 'string'
        ? body.linkedin.trim()
        : typeof currentDoc.linkedin === 'string'
          ? currentDoc.linkedin
          : '',
    instagram:
      typeof body.instagram === 'string'
        ? body.instagram.trim()
        : typeof currentDoc.instagram === 'string'
          ? currentDoc.instagram
          : '',
    facebook:
      typeof body.facebook === 'string'
        ? body.facebook.trim()
        : typeof currentDoc.facebook === 'string'
          ? currentDoc.facebook
          : '',
  }

  if (typeof body.password === 'string' && body.password.trim()) {
    if (body.password.trim().length < 6) {
      return Response.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 },
      )
    }
    updateData.password = body.password.trim()
  }

  const updated = await payload.update({
    collection: 'users',
    id,
    data: updateData,
    overrideAccess: true,
  })

  return Response.json({
    user: serializeAdminUser(updated as unknown as Record<string, unknown>),
    message: 'User updated successfully.',
  })
}
