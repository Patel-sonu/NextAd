import config from '@payload-config'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import {
  getAdminSessionFromCookies,
  getAdminSessionFromRequest,
  isActiveAdminUser,
  type AdminJwtPayload,
} from './security'

export async function verifyLiveAdminSession(
  session: AdminJwtPayload | null,
): Promise<{
  session: AdminJwtPayload
  user: Record<string, unknown>
} | null> {
  if (!session) return null
  try {
    const payload = await getPayload({ config })
    const user = await payload
      .findByID({
        collection: 'users',
        id: session.sub,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null)

    if (!user || !isActiveAdminUser(user as unknown as Record<string, unknown>)) {
      return null
    }

    return {
      session,
      user: user as unknown as Record<string, unknown>,
    }
  } catch {
    return null
  }
}

export async function requireActiveAdminRequest(request: Request) {
  const session = await getAdminSessionFromRequest(request)
  return verifyLiveAdminSession(session)
}

export async function requireActiveAdminPage(payloadUser?: unknown) {
  const session = await getAdminSessionFromCookies()
  const verified = await verifyLiveAdminSession(session)

  if (!verified) {
    if (session || payloadUser) {
      redirect('/admin/unauthorized')
    }
    redirect('/admin/login')
  }

  return verified
}
