'use client'

import { useState, type MouseEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BriefcaseBusiness,
  FileText,
  FolderKanban,
  Globe,
  HelpCircle,
  Inbox,
  Info,
  LayoutDashboard,
  Menu,
  PanelTop,
  Phone,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react'

const navigation = [
  { href: '/admin', label: 'Dashboard', Icon: LayoutDashboard },
  { href: '/admin/hero-section', label: 'Hero Section', Icon: PanelTop },
  { href: '/admin/about-us', label: 'About Us', Icon: Info },
  { href: '/admin/seo', label: 'SEO Metadata', Icon: Globe },
  { href: '/admin/services', label: 'Services', Icon: BriefcaseBusiness },
  { href: '/admin/blog-posts', label: 'Blog Posts', Icon: FileText },
  { href: '/admin/portfolio', label: 'Portfolio', Icon: FolderKanban },
  { href: '/admin/faq', label: 'FAQ', Icon: HelpCircle },
  { href: '/admin/privacy-policy', label: 'Privacy Policy', Icon: ShieldCheck },
  { href: '/admin/owner', label: 'Owner Profile', Icon: UserCheck },
  { href: '/admin/contact-details', label: 'Contact Details', Icon: Phone },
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
  const [mobileOpen, setMobileOpen] = useState(false)

  const currentNav = navigation.find(
    ({ href }) => pathname === href || (href !== '/admin' && pathname.startsWith(`${href}/`)),
  )

  return (
    <div className="na-admin-sidebar-content">
      <div className="na-admin-sidebar-top">
        <Link
          className="na-admin-brand"
          href="/admin"
          prefetch={false}
          onClick={navigateFully('/admin')}
          aria-label="NextAd dashboard"
        >
          <Image
            src="/images/nextad-logo-wordmark-dark.png"
            alt="NextAd — Grow Beyond Limits."
            width={1200}
            height={418}
            priority
            className="na-admin-brand-logo"
          />
          <small>{currentNav ? currentNav.label.toUpperCase() : 'CONTENT STUDIO'}</small>
        </Link>

        <button
          type="button"
          className="na-admin-mobile-toggle"
          aria-label={mobileOpen ? 'Close admin menu' : 'Open admin menu'}
          aria-expanded={mobileOpen}
          aria-controls="na-admin-mobile-nav"
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      <div
        id="na-admin-mobile-nav"
        className={`na-admin-sidebar-menu${mobileOpen ? ' is-open' : ''}`}
      >
        <p className="na-admin-nav-label">WORKSPACE</p>
        <nav className="na-admin-nav-links" aria-label="Admin navigation">
          {navigation.map(({ href, label, Icon }) => {
            const active = pathname === href || (href !== '/admin' && pathname.startsWith(`${href}/`))

            return (
              <Link
                key={href}
                href={href}
                prefetch={false}
                onClick={(event) => {
                  setMobileOpen(false)
                  navigateFully(href)(event)
                }}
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
    </div>
  )
}