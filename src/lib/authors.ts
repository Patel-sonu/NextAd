import config from '@payload-config'
import { getPayload } from 'payload'
import { resolveUserRole } from '@/src/lib/security'

export interface PublicAuthorProfile {
  id: string
  slug: string
  name: string
  designation: string
  avatar: string
  bio: string
  linkedin: string
  instagram: string
  facebook: string
  updatedAt?: string
}

export interface AdminUserRecord {
  id: string | number
  name: string
  email: string
  role: 'admin' | 'user'
  active: boolean
  status: 'active' | 'inactive'
  profileSlug: string
  designation: string
  avatar: string
  bio: string
  linkedin: string
  instagram: string
  facebook: string
  createdAt: string
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function sanitizeExternalUrl(value: unknown): string {
  const raw = asString(value)
  if (!raw) return ''
  if (raw.startsWith('https://') || raw.startsWith('http://')) return raw
  if (raw.startsWith('/')) return raw
  return `https://${raw.replace(/^\/+/, '')}`
}

export function makeAuthorSlug(name: string, id: string | number): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const idStr = String(id || '').trim()
  if (!base) return idStr || 'author'
  return idStr ? `${base}-${idStr}` : base
}

export function serializeAdminUser(doc: Record<string, unknown>): AdminUserRecord {
  const active = doc.active !== false && doc.status !== 'inactive'
  const id = (doc.id as string | number) ?? ''
  const name = asString(doc.name)
  const storedSlug = asString(doc.profileSlug)
  return {
    id,
    name,
    email: asString(doc.email),
    role: resolveUserRole(doc.role),
    active,
    status: active ? 'active' : 'inactive',
    profileSlug: storedSlug || makeAuthorSlug(name, id),
    designation: asString(doc.designation),
    avatar: asString(doc.avatar),
    bio: asString(doc.bio),
    linkedin: asString(doc.linkedin),
    instagram: asString(doc.instagram),
    facebook: asString(doc.facebook),
    createdAt: typeof doc.createdAt === 'string' ? doc.createdAt : '',
  }
}

export function toPublicAuthorProfile(
  doc: Record<string, unknown>,
  overrideAvatar?: string,
): PublicAuthorProfile {
  const id = String(doc.id ?? '')
  const name = asString(doc.name) || asString(doc.email).split('@')[0] || 'Author'
  const storedSlug = asString(doc.profileSlug)
  const avatar = asString(overrideAvatar) || asString(doc.avatar)
  return {
    id,
    slug: storedSlug || makeAuthorSlug(name, id),
    name,
    designation: asString(doc.designation),
    avatar,
    bio: asString(doc.bio),
    linkedin: sanitizeExternalUrl(doc.linkedin),
    instagram: sanitizeExternalUrl(doc.instagram),
    facebook: sanitizeExternalUrl(doc.facebook),
    updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : undefined,
  }
}

export async function getAllAdminUsersList(): Promise<AdminUserRecord[]> {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'users',
    sort: '-createdAt',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  })

  return result.docs.map((doc) =>
    serializeAdminUser(doc as unknown as Record<string, unknown>),
  )
}

export async function getPublicAuthorProfilesMap(): Promise<
  Map<string, PublicAuthorProfile>
> {
  const map = new Map<string, PublicAuthorProfile>()
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'users',
      limit: 200,
      depth: 0,
      overrideAccess: true,
    })

    for (const raw of result.docs) {
      const profile = toPublicAuthorProfile(raw as unknown as Record<string, unknown>)
      if (profile.id) {
        map.set(profile.id, profile)
      }
    }
  } catch {
    // Allow graceful fallback if DB isn't ready yet.
  }
  return map
}

export async function getPublicAuthorBySlugOrId(
  slugOrId: string,
): Promise<PublicAuthorProfile | null> {
  const target = decodeURIComponent(slugOrId).trim()
  if (!target) return null

  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'users',
      limit: 200,
      depth: 0,
      overrideAccess: true,
    })

    for (const raw of result.docs) {
      const profile = toPublicAuthorProfile(raw as unknown as Record<string, unknown>)
      if (profile.slug === target || profile.id === target) {
        return profile
      }
    }

    // Fallback: allow trailing -<id> match if user's display name changed
    const trailingIdMatch = target.match(/-(\d+)$/)
    if (trailingIdMatch) {
      const matchedId = trailingIdMatch[1]
      for (const raw of result.docs) {
        const profile = toPublicAuthorProfile(raw as unknown as Record<string, unknown>)
        if (profile.id === matchedId) {
          return profile
        }
      }
    }
  } catch {
    return null
  }

  return null
}
