import { jwtVerify, SignJWT } from 'jose'
import { cookies } from 'next/headers'
import type { NextRequest } from 'next/server'

export const ADMIN_JWT_COOKIE = 'nextad_admin_token'
export const PAYLOAD_TOKEN_COOKIE = 'payload-token'
export const ADMIN_TOKEN_TTL_SECONDS = 30 * 60 // 30 minutes

export type UserRole = 'admin' | 'user'

export interface AdminJwtPayload {
  sub: string
  email: string
  name: string
  role: UserRole
  active: boolean
  jti: string
  type: 'admin-session'
  iat?: number
  exp?: number
}

// In-memory revocation store (NOT persisted in DB) so logged-out JWTs are immediately invalid.
type RevocationStore = Map<string, number>
const globalForSecurity = globalThis as unknown as {
  __nextadRevokedJtis?: RevocationStore
}

function getRevocationStore(): RevocationStore {
  if (!globalForSecurity.__nextadRevokedJtis) {
    globalForSecurity.__nextadRevokedJtis = new Map<string, number>()
  }
  return globalForSecurity.__nextadRevokedJtis
}

function pruneExpiredRevocations(store: RevocationStore) {
  const nowSec = Math.floor(Date.now() / 1000)
  for (const [jti, exp] of store.entries()) {
    if (exp <= nowSec) {
      store.delete(jti)
    }
  }
}

function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || process.env.PAYLOAD_SECRET
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'Missing JWT_SECRET or PAYLOAD_SECRET environment variable in production.',
      )
    }
    return new TextEncoder().encode('nextad-fallback-dev-secret-change-in-env')
  }
  return new TextEncoder().encode(secret)
}

export {
  sanitizeGoogleMapsEmbedUrl,
  sanitizeHref,
  sanitizeHttpUrl,
} from './url'

export function resolveUserRole(role: unknown): UserRole {
  if (role === 'user') return 'user'
  if (role === 'admin') return 'admin'
  // Legacy users created before the role field existed default to admin.
  if (role === undefined || role === null || role === '') return 'admin'
  return 'user'
}

export function isActiveAdminUser(user: unknown): boolean {
  if (!user || typeof user !== 'object') return false
  const candidate = user as {
    role?: unknown
    active?: unknown
    status?: unknown
  }
  const role = resolveUserRole(candidate.role)
  const isActive = candidate.active !== false && candidate.status !== 'inactive'
  return role === 'admin' && isActive
}

export async function createAdminJwt(user: {
  id: string | number
  email: string
  name?: string | null
  role?: unknown
  active?: unknown
  status?: unknown
}): Promise<{ token: string; jti: string; expiresAt: number }> {
  const role = resolveUserRole(user.role)
  const active = user.active !== false && user.status !== 'inactive'

  if (role !== 'admin') {
    throw new Error('Only users with the admin role can receive an admin token.')
  }
  if (!active) {
    throw new Error('Inactive users cannot sign in to the admin panel.')
  }

  const jti = crypto.randomUUID()
  const nowSec = Math.floor(Date.now() / 1000)
  const expiresAt = nowSec + ADMIN_TOKEN_TTL_SECONDS

  const token = await new SignJWT({
    email: user.email,
    name: user.name || '',
    role,
    active: true,
    type: 'admin-session',
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(String(user.id))
    .setJti(jti)
    .setIssuedAt(nowSec)
    .setExpirationTime(expiresAt)
    .sign(getJwtSecretKey())

  return { token, jti, expiresAt }
}

export function isTokenRevoked(jti: string | undefined): boolean {
  if (!jti) return true
  const store = getRevocationStore()
  pruneExpiredRevocations(store)
  return store.has(jti)
}

export async function verifyAdminJwt(
  token: string | undefined | null,
): Promise<AdminJwtPayload | null> {
  if (!token || !token.trim()) return null

  try {
    const { payload } = await jwtVerify(token.trim(), getJwtSecretKey(), {
      algorithms: ['HS256'],
    })

    if (
      payload.type !== 'admin-session' ||
      typeof payload.sub !== 'string' ||
      typeof payload.jti !== 'string' ||
      payload.role !== 'admin' ||
      payload.active !== true
    ) {
      return null
    }

    if (isTokenRevoked(payload.jti)) {
      return null
    }

    return {
      sub: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : '',
      name: typeof payload.name === 'string' ? payload.name : '',
      role: 'admin',
      active: true,
      jti: payload.jti,
      type: 'admin-session',
      iat: payload.iat,
      exp: payload.exp,
    }
  } catch {
    return null
  }
}

export async function revokeAdminJwt(
  token: string | undefined | null,
): Promise<void> {
  if (!token || !token.trim()) return
  try {
    const { payload } = await jwtVerify(token.trim(), getJwtSecretKey(), {
      algorithms: ['HS256'],
    })
    if (typeof payload.jti === 'string') {
      const store = getRevocationStore()
      pruneExpiredRevocations(store)
      const exp =
        typeof payload.exp === 'number'
          ? payload.exp
          : Math.floor(Date.now() / 1000) + ADMIN_TOKEN_TTL_SECONDS
      store.set(payload.jti, exp)
    }
  } catch {
    // Token already invalid or expired.
  }
}

export function extractAdminTokenFromRequest(request: Request | NextRequest): string | null {
  const authHeader = request.headers.get('authorization')
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim()
  }

  if ('cookies' in request && typeof request.cookies?.get === 'function') {
    const cookieVal = request.cookies.get(ADMIN_JWT_COOKIE)?.value
    if (cookieVal) return cookieVal
  }

  const cookieHeader = request.headers.get('cookie') || ''
  for (const part of cookieHeader.split(';')) {
    const [rawKey, ...rest] = part.trim().split('=')
    if (rawKey === ADMIN_JWT_COOKIE) {
      return decodeURIComponent(rest.join('='))
    }
  }

  return null
}

export async function getAdminSessionFromRequest(
  request: Request | NextRequest,
): Promise<AdminJwtPayload | null> {
  const token = extractAdminTokenFromRequest(request)
  return verifyAdminJwt(token)
}

export async function getAdminSessionFromCookies(): Promise<AdminJwtPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_JWT_COOKIE)?.value
  return verifyAdminJwt(token)
}
