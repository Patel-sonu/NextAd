import { NextResponse } from 'next/server'
import {
  ADMIN_JWT_COOKIE,
  extractAdminTokenFromRequest,
  PAYLOAD_TOKEN_COOKIE,
  revokeAdminJwt,
} from '@/src/lib/security'

export const dynamic = 'force-dynamic'

async function performLogout(request: Request, redirectToLogin = false) {
  const token = extractAdminTokenFromRequest(request)
  await revokeAdminJwt(token)

  const response = redirectToLogin
    ? NextResponse.redirect(new URL('/admin/login', request.url))
    : NextResponse.json({ message: 'Logged out and JWT token invalidated.' })

  response.cookies.set(ADMIN_JWT_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  response.cookies.set(PAYLOAD_TOKEN_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })

  return response
}

export async function POST(request: Request) {
  return performLogout(request, false)
}

export async function GET(request: Request) {
  return performLogout(request, true)
}
