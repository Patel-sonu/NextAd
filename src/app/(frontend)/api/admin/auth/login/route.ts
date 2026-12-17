import config from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import {
  ADMIN_JWT_COOKIE,
  ADMIN_TOKEN_TTL_SECONDS,
  createAdminJwt,
  isActiveAdminUser,
  PAYLOAD_TOKEN_COOKIE,
} from '@/src/lib/security'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    email?: string
    password?: string
  } | null

  const email = body?.email?.trim() ?? ''
  const password = body?.password ?? ''

  if (!email || !password) {
    return NextResponse.json(
      { error: 'Email and password are required.' },
      { status: 400 },
    )
  }

  try {
    const payload = await getPayload({ config })

    const loginResult = await payload.login({
      collection: 'users',
      data: { email, password },
      depth: 0,
    })

    const loggedUser = loginResult.user as unknown as Record<string, unknown> & {
      id: string | number
      email: string
      name?: string
    }

    if (!isActiveAdminUser(loggedUser)) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 },
      )
    }

    const { token } = await createAdminJwt(loggedUser)

    const response = NextResponse.json({
      ok: true,
      user: {
        id: loggedUser.id,
        email: loggedUser.email,
        name: typeof loggedUser.name === 'string' ? loggedUser.name : '',
      },
    })

    const isProd = process.env.NODE_ENV === 'production'

    response.cookies.set(ADMIN_JWT_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      path: '/',
      maxAge: ADMIN_TOKEN_TTL_SECONDS,
    })

    if (loginResult.token) {
      response.cookies.set(PAYLOAD_TOKEN_COOKIE, loginResult.token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProd,
        path: '/',
        maxAge: ADMIN_TOKEN_TTL_SECONDS,
      })
    }

    return response
  } catch {
    return NextResponse.json(
      { error: 'Invalid email or password.' },
      { status: 401 },
    )
  }
}
