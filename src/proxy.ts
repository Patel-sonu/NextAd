import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import {
  extractAdminTokenFromRequest,
  verifyAdminJwt,
} from '@/src/lib/security'

const PUBLIC_ADMIN_PAGES = new Set([
  '/admin/login',
  '/admin/logout',
  '/admin/unauthorized',
  '/admin/create-first-user',
  '/admin/forgot',
])

const PUBLIC_AUTH_APIS = new Set([
  '/api/admin/auth/login',
  '/api/admin/auth/logout',
  '/api/users/login',
  '/api/users/logout',
  '/api/users/first-register',
  '/api/users/forgot-password',
  '/api/users/reset-password',
])

function isPublicAdminPage(pathname: string): boolean {
  if (PUBLIC_ADMIN_PAGES.has(pathname)) return true
  if (pathname.startsWith('/admin/reset')) return true
  return false
}

function isProtectedApiRequest(pathname: string, method: string): boolean {
  if (PUBLIC_AUTH_APIS.has(pathname)) return false

  if (pathname.startsWith('/api/admin/')) return true
  if (pathname === '/api/users' || pathname.startsWith('/api/users/')) return true

  if (
    pathname === '/api/blogs/stats' ||
    pathname === '/api/services/stats' ||
    pathname === '/api/portfolio-items/stats'
  ) {
    return true
  }

  // Public frontend read-only endpoints (no login required for regular users)
  if (method === 'GET') {
    if (
      pathname === '/api/hero-section' ||
      pathname === '/api/about-us' ||
      pathname === '/api/owner-profile' ||
      pathname === '/api/contact-form' ||
      pathname === '/api/favicon' ||
      pathname === '/api/site-branding' ||
      pathname === '/api/blogs' ||
      pathname.startsWith('/api/blogs/') ||
      pathname === '/api/categories' ||
      pathname === '/api/portfolio-items' ||
      pathname.startsWith('/api/portfolio-items/') ||
      pathname.startsWith('/api/media/file/')
    ) {
      return false
    }
  }

  if (pathname === '/api/contact' && method === 'POST') {
    return false
  }

  // Payload REST collection & global routes
  if (
    pathname.startsWith('/api/services') ||
    pathname.startsWith('/api/blog-posts') ||
    pathname.startsWith('/api/blog-categories') ||
    pathname.startsWith('/api/portfolio') ||
    pathname.startsWith('/api/globals') ||
    pathname.startsWith('/api/media') ||
    pathname.startsWith('/api/categories') ||
    pathname.startsWith('/api/contact-inquiries') ||
    pathname === '/api/owner-profile' ||
    pathname === '/api/site-branding'
  ) {
    return true
  }

  return false
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const method = request.method.toUpperCase()

  // 1. Protect Frontend /admin routes
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (isPublicAdminPage(pathname)) {
      return NextResponse.next()
    }

    const token = extractAdminTokenFromRequest(request)
    if (!token) {
      if (pathname === '/admin') {
        return NextResponse.redirect(new URL('/admin/login', request.url))
      }
      return NextResponse.redirect(new URL('/admin/unauthorized', request.url))
    }

    const session = await verifyAdminJwt(token)
    if (!session || session.role !== 'admin' || !session.active) {
      return NextResponse.redirect(new URL('/admin/unauthorized', request.url))
    }

    return NextResponse.next()
  }

  // 2. Protect Backend Admin API routes
  if (pathname.startsWith('/api/') && isProtectedApiRequest(pathname, method)) {
    const token = extractAdminTokenFromRequest(request)
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized: Missing admin JWT token.' },
        { status: 401 },
      )
    }

    const session = await verifyAdminJwt(token)
    if (!session || session.role !== 'admin' || !session.active) {
      return NextResponse.json(
        { error: 'Unauthorized: Invalid, expired, or non-admin token.' },
        { status: 403 },
      )
    }

    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/:path*'],
}
