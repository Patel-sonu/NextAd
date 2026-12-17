'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BriefcaseBusiness,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  PanelTop,
  UserCheck,
  Users,
} from 'lucide-react'
import type { MouseEvent } from 'react'

const navigation = [
  { href: '/admin', label: 'Dashboard', Icon: LayoutDashboard },
  { href: '/admin/hero-section', label: 'Hero Section', Icon: PanelTop },
  { href: '/admin/services', label: 'Services', Icon: BriefcaseBusiness },
  { href: '/admin/blog-posts', label: 'Blog Posts', Icon: FileText },
  { href: '/admin/portfolio', label: 'Portfolio', Icon: FolderKanban },
  { href: '/admin/owner', label: 'Owner Profile', Icon: UserCheck },
  { href: '/admin/inquiries', label: 'Inquiries', Icon: Inbox },
  { href: '/admin/users', label: 'Users', Icon: Users },
]

function navigateFully(href: string) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    window.location.assign(href)
  }
}

export default function CustomSidebar() {
  const pathname = usePathname()

  return (
    <div className="na-admin-sidebar-content">
      <Link className="na-admin-brand" href="/admin" prefetch={false} onClick={navigateFully('/admin')} aria-label="NextAd dashboard">
        <span className="na-admin-brand-mark">N</span>
        <span>
          <strong>NextAd</strong>
          <small>CONTENT STUDIO</small>
        </span>
      </Link>
      <p className="na-admin-nav-label">WORKSPACE</p>
      <nav className="na-admin-nav-links" aria-label="Admin navigation">
        {navigation.map(({ href, label, Icon }) => {
          const active = pathname === href || (href !== '/admin' && pathname.startsWith(`${href}/`))

          return (
            <Link
              key={href}
              href={href}
              prefetch={false}
              onClick={navigateFully(href)}
              className={`na-admin-nav-link${active ? ' is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>
      <div className="na-admin-sidebar-footer">
        <button
          type="button"
          className="na-admin-logout na-admin-logout-btn"
          onClick={() => {
            void fetch('/api/admin/auth/logout', {
              method: 'POST',
              credentials: 'same-origin',
            }).finally(() => {
              window.location.assign('/admin/login')
            })
          }}
        >
          Sign out
        </button>
      </div>
    </div>
  )
}