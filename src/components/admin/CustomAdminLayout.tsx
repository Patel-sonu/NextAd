import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'
import { ArrowUpRight, BriefcaseBusiness, FileText, FolderKanban, Globe, HelpCircle, Inbox, Info, PanelTop, Phone, Plus, ShieldCheck, Sparkles, UserCheck, Users } from 'lucide-react'
import { parseCMSBlogPost } from '@/data/cmsBlog'
import { parseCMSPortfolioItem } from '@/data/cmsPortfolio'
import { parseCMSService } from '@/data/cmsService'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import { computeBlogStats } from '@/src/lib/blogPosts'
import { computePortfolioStats } from '@/src/lib/portfolio'
import { computeServiceStats } from '@/src/lib/services'
import AdminWorkspace from './AdminWorkspace'

export default async function CustomAdminLayout({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  await requireActiveAdminPage(initPageResult.req.user)

  const { payload } = initPageResult.req
  let servicesTotal = 0
  let activeServicesCount = 0
  let unpublishedServicesCount = 0
  let deletedServicesCount = 0
  let publishedToday = 0
  let publishedBlogsCount = 0
  let scheduledBlogsCount = 0
  let unpublishedBlogsCount = 0
  let deletedBlogsCount = 0
  let activePortfolioCount = 0
  let unpublishedPortfolioCount = 0
  let deletedPortfolioCount = 0
  let usersCount = 0
  let activeUsersCount = 0
  let totalInquiriesCount = 0
  let newInquiriesCount = 0

  try {
    const [servicesRes, blogsRes, portfolioRes, usersRes, inquiriesRes] = await Promise.all([
      payload.find({ collection: 'services', limit: 200, depth: 0, overrideAccess: true }),
      payload.find({ collection: 'blog-posts', limit: 200, depth: 0, overrideAccess: true }),
      payload.find({ collection: 'portfolio', limit: 200, depth: 0, overrideAccess: true }),
      payload.find({ collection: 'users', limit: 200, depth: 0, overrideAccess: true }),
      payload.find({ collection: 'contact-inquiries', limit: 250, depth: 0, overrideAccess: true }),
    ])

    totalInquiriesCount = inquiriesRes.totalDocs
    newInquiriesCount = inquiriesRes.docs.filter((raw) => {
      const doc = raw as unknown as Record<string, unknown>
      return !doc.status || doc.status === 'new'
    }).length

    usersCount = usersRes.totalDocs
    activeUsersCount = usersRes.docs.filter((raw) => {
      const doc = raw as unknown as Record<string, unknown>
      return doc.active !== false && doc.status !== 'inactive'
    }).length

    const serviceStats = computeServiceStats(
      servicesRes.docs.map((doc) =>
        parseCMSService(doc as unknown as Record<string, unknown>),
      ),
    )
    servicesTotal = serviceStats.allTime.total
    activeServicesCount = serviceStats.allTime.active
    unpublishedServicesCount = serviceStats.allTime.unpublished
    deletedServicesCount = serviceStats.allTime.deleted

    const blogStats = computeBlogStats(
      blogsRes.docs.map((doc) =>
        parseCMSBlogPost(doc as unknown as Record<string, unknown>),
      ),
    )
    publishedToday = blogStats.today.published
    publishedBlogsCount = blogStats.allTime.published
    scheduledBlogsCount = blogStats.allTime.scheduled
    unpublishedBlogsCount = blogStats.allTime.unpublished
    deletedBlogsCount = blogStats.allTime.deleted

    const portfolioStats = computePortfolioStats(
      portfolioRes.docs.map((doc) =>
        parseCMSPortfolioItem(doc as unknown as Record<string, unknown>),
      ),
    )
    activePortfolioCount = portfolioStats.allTime.active
    unpublishedPortfolioCount = portfolioStats.allTime.unpublished
    deletedPortfolioCount = portfolioStats.allTime.deleted
  } catch {
    // Keep counts at 0 if collections are not yet initialized in the database.
  }

  return (
    <AdminWorkspace>
      <main className="na-admin-page">
        <header className="na-admin-page-header">
          <div>
            <p className="na-admin-eyebrow">NEXTAD CONTENT STUDIO</p>
            <h1>Dashboard</h1>
            <p className="na-admin-subtitle">Keep your website content clear, current, and on brand.</p>
          </div>
          <div className="na-admin-service-header-actions">
            <Link className="na-admin-button na-admin-button-secondary" href="/admin/hero-section">
              Edit homepage hero <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <Link className="na-admin-button na-admin-button-primary" href="/admin/blog-posts">
              <Plus size={16} aria-hidden="true" /> Manage blog posts
            </Link>
          </div>
        </header>

        <section className="na-admin-welcome" aria-labelledby="welcome-title">
          <div className="na-admin-welcome-icon"><Sparkles size={20} aria-hidden="true" /></div>
          <div className="na-admin-welcome-copy">
            <h2 id="welcome-title">Your content workspace</h2>
            <p>
              Homepage messaging, services, blogs, categories, and portfolio save directly to Payload and sync with your site.
            </p>
          </div>
          <div className="na-admin-dashboard-stats" aria-label="Content summary">
            <div className="na-admin-stat-pill">
              <strong>{publishedToday}</strong>
              <span>Blogs published today</span>
            </div>
            <div className="na-admin-stat-pill">
              <strong>{publishedBlogsCount}</strong>
              <span>All-time published blogs ({unpublishedBlogsCount} unpublished)</span>
            </div>
            <div className="na-admin-stat-pill">
              <strong>{activeServicesCount}</strong>
              <span>Active services ({servicesTotal} total)</span>
            </div>
          </div>
        </section>

        <section className="na-admin-card-grid is-four" aria-label="Content areas">
          <Link className="na-admin-content-card" href="/admin/hero-section">
            <span className="na-admin-card-icon"><PanelTop size={19} aria-hidden="true" /></span>
            <span className="na-admin-card-copy">
              <strong>Hero Section</strong>
              <small>Homepage headline and description</small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="na-admin-content-card" href="/admin/about-us">
            <span className="na-admin-card-icon"><Info size={19} aria-hidden="true" /></span>
            <span className="na-admin-card-copy">
              <strong>About Us</strong>
              <small>Visible heading and description on /about-us</small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="na-admin-content-card" href="/admin/seo">
            <span className="na-admin-card-icon"><Globe size={19} aria-hidden="true" /></span>
            <span className="na-admin-card-copy">
              <strong>SEO Metadata</strong>
              <small>Hidden &lt;head&gt; meta title &amp; description for every page</small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="na-admin-content-card" href="/admin/services">
            <span className="na-admin-card-icon"><BriefcaseBusiness size={19} aria-hidden="true" /></span>
            <span className="na-admin-card-copy">
              <strong>Services</strong>
              <small>
                {servicesTotal
                  ? `${activeServicesCount} active · ${unpublishedServicesCount} unpublished · ${deletedServicesCount} deleted`
                  : 'Create and edit public service pages'}
              </small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="na-admin-content-card" href="/admin/blog-posts">
            <span className="na-admin-card-icon"><FileText size={19} aria-hidden="true" /></span>
            <span className="na-admin-card-copy">
              <strong>Blog Posts</strong>
              <small>
                {publishedBlogsCount || scheduledBlogsCount || unpublishedBlogsCount || deletedBlogsCount
                  ? `${publishedBlogsCount} live · ${scheduledBlogsCount} scheduled · ${unpublishedBlogsCount} unpublished · ${deletedBlogsCount} deleted`
                  : 'Create, edit, and publish blog articles'}
              </small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="na-admin-content-card" href="/admin/portfolio">
            <span className="na-admin-card-icon"><FolderKanban size={19} aria-hidden="true" /></span>
            <span className="na-admin-card-copy">
              <strong>Portfolio</strong>
              <small>
                {activePortfolioCount || unpublishedPortfolioCount || deletedPortfolioCount
                  ? `${activePortfolioCount} active · ${unpublishedPortfolioCount} unpublished · ${deletedPortfolioCount} deleted`
                  : 'Upload case studies & WebP project visuals'}
              </small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="na-admin-content-card" href="/admin/owner">
            <span className="na-admin-card-icon"><UserCheck size={19} aria-hidden="true" /></span>
            <span className="na-admin-card-copy">
              <strong>Owner Profile</strong>
              <small>Founder portrait, bio, contact, experience &amp; projects</small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="na-admin-content-card" href="/admin/contact-details">
            <span className="na-admin-card-icon"><Phone size={19} aria-hidden="true" /></span>
            <span className="na-admin-card-copy">
              <strong>Contact Details</strong>
              <small>Website phone, WhatsApp, email, address &amp; social links</small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="na-admin-content-card" href="/admin/inquiries">
            <span className="na-admin-card-icon"><Inbox size={19} aria-hidden="true" /></span>
            <span className="na-admin-card-copy">
              <strong>Inquiries &amp; Form</strong>
              <small>
                {totalInquiriesCount
                  ? `${newInquiriesCount} new · ${totalInquiriesCount} total leads`
                  : 'Contact leads, dropdowns & form fields'}
              </small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="na-admin-content-card" href="/admin/users">
            <span className="na-admin-card-icon"><Users size={19} aria-hidden="true" /></span>
            <span className="na-admin-card-copy">
              <strong>Users &amp; Roles</strong>
              <small>
                {usersCount
                  ? `${activeUsersCount} active · ${usersCount} total accounts`
                  : 'Create users, roles & active status'}
              </small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="na-admin-content-card" href="/admin/faq">
            <span className="na-admin-card-icon"><HelpCircle size={19} aria-hidden="true" /></span>
            <span className="na-admin-card-copy">
              <strong>FAQ</strong>
              <small>Manage questions, answers &amp; categories on /faq</small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="na-admin-content-card" href="/admin/privacy-policy">
            <span className="na-admin-card-icon"><ShieldCheck size={19} aria-hidden="true" /></span>
            <span className="na-admin-card-copy">
              <strong>Privacy Policy</strong>
              <small>Edit legal privacy sections on /privacy-policy</small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </section>
      </main>
    </AdminWorkspace>
  )
}
