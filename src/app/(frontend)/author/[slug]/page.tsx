import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ChevronRight, UserRound } from 'lucide-react'
import BlogCard from '@/components/ui/BlogCard'
import SmartMediaImage from '@/components/ui/SmartMediaImage'
import { isDisplayableImage } from '@/data/cmsBlog'
import { resolvePageSeo } from '@/data/pageSeo'
import { getPublicAuthorBySlugOrId } from '@/src/lib/authors'
import { getPublishedBlogPostsByAuthor } from '@/src/lib/blogPosts'
import { getPageSeo } from '@/src/lib/pageSeo'
import JsonLd from '@/components/ui/JsonLd'
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from '@/src/lib/seo'

export const revalidate = 300

interface Props {
  params: Promise<{ slug: string }>
}

function SocialBadgeIcon({
  kind,
}: {
  kind: 'linkedin' | 'instagram' | 'facebook'
}) {
  if (kind === 'linkedin') {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37z" />
      </svg>
    )
  }
  if (kind === 'instagram') {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    )
  }
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z" />
    </svg>
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [author, seoOverride] = await Promise.all([
    getPublicAuthorBySlugOrId(slug),
    getPageSeo(`/author/${slug}`),
  ])
  if (!author) return { title: 'Author Not Found' }

  const resolved = resolvePageSeo(seoOverride, {
    path: `/author/${author.slug || slug}`,
    title: `${author.name} — Author Profile`,
    description:
      author.bio ||
      `Read articles and digital marketing insights by ${author.name} at NextAd.`,
  })

  return buildPageMetadata({
    title: resolved.title,
    description: resolved.description,
    path: resolved.slug,
    absoluteTitle: resolved.hasCustomTitle,
    image: author.avatar || undefined,
    keywords: [author.name, author.designation, ...DEFAULT_SEO_KEYWORDS].filter(
      Boolean,
    ),
  })
}

export default async function AuthorProfilePage({ params }: Props) {
  const { slug } = await params
  const author = await getPublicAuthorBySlugOrId(slug)

  if (!author) {
    notFound()
  }

  const authorPosts = await getPublishedBlogPostsByAuthor(author)
  const hasAvatar = isDisplayableImage(author.avatar)
  const socials = [
    author.linkedin
      ? { kind: 'linkedin' as const, label: 'LinkedIn', href: author.linkedin }
      : null,
    author.instagram
      ? { kind: 'instagram' as const, label: 'Instagram', href: author.instagram }
      : null,
    author.facebook
      ? { kind: 'facebook' as const, label: 'Facebook', href: author.facebook }
      : null,
  ].filter((item): item is NonNullable<typeof item> => Boolean(item))

  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: author.name, path: `/author/${author.slug}` },
  ])

  return (
    <main className="min-h-screen bg-white pb-24 text-[#071B3A] sm:pb-32">
      <JsonLd data={breadcrumbJsonLd} />
      <header className="bg-[#EFF6FF] pb-14 pt-28 sm:pb-20 sm:pt-32">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex flex-wrap items-center gap-2 text-xs text-slate-600 sm:text-sm"
          >
            <Link href="/" className="transition-colors hover:text-indigo-700">
              Home
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link href="/blog" className="transition-colors hover:text-indigo-700">
              Blog
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page" className="font-medium text-slate-700">
              {author.name}
            </span>
          </nav>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm sm:p-10">
            <div className="flex flex-col gap-7 sm:flex-row sm:items-center">
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-[#071B3A] text-3xl font-bold text-white shadow-md sm:h-36 sm:w-36">
                {hasAvatar ? (
                  <SmartMediaImage
                    src={author.avatar}
                    alt={author.name}
                    fill
                    priority
                    sizes="(max-width: 640px) 112px, 144px"
                    className="object-cover"
                  />
                ) : (
                  <UserRound size={48} aria-hidden="true" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F3292C]">
                    Author Profile
                  </span>
                  {author.designation && (
                    <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {author.designation}
                    </span>
                  )}
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                    {authorPosts.length}{' '}
                    {authorPosts.length === 1 ? 'Published Article' : 'Published Articles'}
                  </span>
                </div>

                <h1 className="mt-3 font-[family-name:var(--font-playfair)] text-3xl font-extrabold tracking-tight text-[#071B3A] sm:text-4xl lg:text-5xl">
                  {author.name}
                </h1>

                <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  {author.bio ||
                    `Contributor and digital growth writer at NextAd.`}
                </p>

                {socials.length > 0 && (
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    {socials.map((item) => (
                      <a
                        key={item.kind}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-[#071B3A] transition-colors hover:border-[#071B3A] hover:bg-[#071B3A] hover:text-white"
                      >
                        <SocialBadgeIcon kind={item.kind} />
                        <span>{item.label}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-[1440px] px-4 pt-12 sm:px-8 sm:pt-14 lg:px-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#F3292C]">
              ARTICLES &amp; INSIGHTS
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-playfair)] text-2xl font-bold text-[#071B3A] sm:text-3xl">
              Posts by {author.name}
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#071B3A] transition-colors hover:border-[#071B3A]"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>All Blog Articles</span>
          </Link>
        </div>

        {authorPosts.length > 0 ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 xl:grid-cols-3">
            {authorPosts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center sm:p-10">
            <p className="text-base font-medium text-slate-700">
              No published articles from {author.name} yet.
            </p>
            <Link
              href="/blog"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#071B3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#F3292C]"
            >
              Explore Blog Library
            </Link>
          </div>
        )}
      </section>
    </main>
  )
}
