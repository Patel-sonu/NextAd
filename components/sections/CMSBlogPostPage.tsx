'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronRight,
  Lightbulb,
  LoaderCircle,
  UserRound,
} from 'lucide-react'
import SmartMediaImage from '@/components/ui/SmartMediaImage'
import {
  isDisplayableImage,
  makeBlogSlug,
  type BlogCategoryGroupItem,
} from '@/data/cmsBlog'
import {
  blogCategoryGroups as defaultCategoryGroups,
  type BlogPost,
} from '@/data/posts'
import { getRelatedServicesForPost } from '@/data/seoLinks'
import { uploadBlogImageToMedia } from '@/src/components/admin/imageUpload'

export type BlogPreviewField =
  | 'title'
  | 'author'
  | 'readTime'
  | 'excerpt'
  | 'introParagraph'
  | 'sectionHeading'
  | 'sectionParagraph'
  | 'sectionBullet'
  | 'keyTakeaway'
  | 'faqQuestion'
  | 'faqAnswer'

interface EditableTextProps {
  as: 'h1' | 'h2' | 'h3' | 'p' | 'span'
  value: string
  placeholder?: string
  className?: string
  editable: boolean
  onChange?: (next: string) => void
}

function EditableText({
  as: Tag,
  value,
  placeholder,
  className,
  editable,
  onChange,
}: EditableTextProps) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!editable || !el) return
    if (document.activeElement !== el && el.textContent !== value) {
      el.textContent = value
    }
  }, [editable, value])

  if (!editable) {
    return <Tag className={className}>{value}</Tag>
  }

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node
      }}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      className={className}
      onInput={(event) => onChange?.(event.currentTarget.textContent ?? '')}
    />
  )
}

function formatDisplayDate(dateValue: string): string {
  if (!dateValue) return 'Recent'
  const parsed = new Date(`${dateValue}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return dateValue
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed)
}

function SocialLinkIcon({ kind }: { kind: 'linkedin' | 'instagram' | 'facebook' }) {
  if (kind === 'linkedin') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37z" />
      </svg>
    )
  }
  if (kind === 'instagram') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    )
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z" />
    </svg>
  )
}

function BlogCoverImage({
  src,
  alt,
  priority,
  sizes,
  className,
}: {
  src: string
  alt: string
  priority?: boolean
  sizes: string
  className: string
}) {
  return (
    <SmartMediaImage
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className={className}
    />
  )
}

export default function CMSBlogPostPage({
  post,
  relatedPosts = [],
  categoryGroups,
  onTextChange,
  onImageChange,
}: {
  post: BlogPost
  relatedPosts?: BlogPost[]
  categoryGroups?: BlogCategoryGroupItem[]
  onTextChange?: (
    field: BlogPreviewField,
    value: string,
    index?: number,
    nestedIndex?: number,
  ) => void
  onImageChange?: (nextImage: string) => void
}) {
  const activeGroups: BlogCategoryGroupItem[] =
    categoryGroups ??
    defaultCategoryGroups.map((g) => ({ group: g.group, items: [...g.items] }))
  const isEditable = Boolean(onTextChange)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const formattedDate = formatDisplayDate(post.date)
  const hasImage = isDisplayableImage(post.image)

  const visibleSections = isEditable
    ? post.sections
    : post.sections.filter(
        (section) =>
          section.heading.trim() ||
          section.paragraphs.some(Boolean) ||
          (section.bullets && section.bullets.some(Boolean)),
      )

  const visibleIntro = isEditable ? post.content : post.content.filter(Boolean)
  const visibleFaqs = isEditable
    ? (post.faqs ?? [])
    : (post.faqs ?? []).filter((faq) => faq.question.trim() || faq.answer.trim())

  async function handlePreviewImagePick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !onImageChange) return
    setUploadingPhoto(true)
    setPhotoError('')
    try {
      const nextSrc = await uploadBlogImageToMedia(file, post.title)
      onImageChange(nextSrc)
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not update photo.')
    } finally {
      setUploadingPhoto(false)
    }
  }

  return (
    <article
      className={`${isEditable ? 'na-admin-blog-live-preview ' : ''}min-h-screen bg-white pb-24 text-[#071B3A] sm:pb-32`}
    >
      <header className="na-blog-hero bg-[#EFF6FF] pb-12 pt-28 sm:pb-16 sm:pt-32">
        <div className="na-blog-container mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="na-blog-breadcrumb mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-600 sm:text-sm"
          >
            <Link
              href="/"
              onClick={isEditable ? (e) => e.preventDefault() : undefined}
              className="transition-colors hover:text-indigo-700"
            >
              Home
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link
              href="/blog"
              onClick={isEditable ? (e) => e.preventDefault() : undefined}
              className="transition-colors hover:text-indigo-700"
            >
              Articles
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page" className="font-medium text-slate-700">
              {post.title || 'Untitled post'}
            </span>
          </nav>

          <div className="na-blog-hero-grid grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <div>
              <EditableText
                as="h1"
                value={post.title}
                placeholder="Write your blog headline..."
                editable={isEditable}
                onChange={(val) => onTextChange?.('title', val)}
                className="font-[family-name:var(--font-playfair)] text-3xl font-extrabold leading-tight tracking-tight text-[#071B3A] sm:text-4xl lg:text-5xl"
              />

              <p className="na-blog-byline mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                <span>Published on {formattedDate}</span>
                {post.updatedAt &&
                  post.updatedAt.slice(0, 10) !== (post.date || '').slice(0, 10) && (
                    <span>
                      • Updated on{' '}
                      {new Date(post.updatedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        timeZone: 'UTC',
                      })}
                    </span>
                  )}
                <span>by</span>
                {isEditable ? (
                  <EditableText
                    as="span"
                    value={post.author}
                    placeholder="NextAd Team"
                    editable
                    onChange={(val) => onTextChange?.('author', val)}
                    className="font-semibold text-[#071B3A]"
                  />
                ) : (
                  <a
                    href="#author-profile"
                    className="na-blog-author-jump inline-flex items-center gap-2 font-semibold text-[#071B3A] underline decoration-[#F3292C]/45 underline-offset-4 transition-colors hover:text-[#F3292C]"
                  >
                    {isDisplayableImage(
                      post.authorImage || post.authorProfile?.avatar || '',
                    ) && (
                      <SmartMediaImage
                        src={post.authorImage || post.authorProfile?.avatar || ''}
                        alt={post.author || 'Blog author'}
                        width={24}
                        height={24}
                        sizes="24px"
                        className="h-6 w-6 rounded-full border border-slate-300 object-cover"
                      />
                    )}
                    <span>{post.author}</span>
                  </a>
                )}
              </p>
            </div>

            {(hasImage || isEditable) && (
              <div className="na-blog-cover-wrap relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
                {hasImage ? (
                  <BlogCoverImage
                    src={post.image}
                    alt={post.title || 'Blog cover photo'}
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="na-blog-cover-empty flex h-full w-full items-center justify-center bg-gradient-to-br from-[#071B3A] via-[#1B1445] to-[#F3292C]/70 text-sm font-semibold text-white/80">
                    No cover photo selected
                  </div>
                )}

                {isEditable && onImageChange && (
                  <label className="na-blog-preview-photo-btn">
                    {uploadingPhoto ? (
                      <LoaderCircle size={15} className="na-admin-spinner" />
                    ) : (
                      <Camera size={15} aria-hidden="true" />
                    )}
                    <span>{uploadingPhoto ? 'Updating...' : 'Change photo'}</span>
                    <input
                      type="file"
                      accept="image/*,.webp"
                      hidden
                      onChange={(e) => void handlePreviewImagePick(e)}
                    />
                  </label>
                )}

                {photoError && (
                  <p className="na-blog-preview-photo-error" role="alert">
                    {photoError}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="na-blog-container mx-auto max-w-[1440px] px-4 py-8 sm:px-8 sm:py-14 lg:px-10">
        <div className="na-blog-layout grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* MAIN ARTICLE COLUMN */}
          <div className="na-blog-main lg:order-2 lg:col-span-7">
            <div className="na-blog-article-card rounded-2xl border border-slate-100 bg-white p-7 text-[#071B3A] shadow-sm sm:p-11">
              {(post.excerpt || isEditable) && (
                <EditableText
                  as="p"
                  value={post.excerpt}
                  placeholder="Write a concise summary / excerpt for this blog post..."
                  editable={isEditable}
                  onChange={(val) => onTextChange?.('excerpt', val)}
                  className="na-blog-excerpt text-base font-medium leading-relaxed text-slate-700 sm:text-lg"
                />
              )}

              {visibleIntro.length > 0 && (
                <div className="na-blog-intro mt-5 space-y-4 text-base leading-relaxed text-slate-700 sm:text-lg">
                  {visibleIntro.map((paragraph, idx) => (
                    <EditableText
                      key={`intro-${idx}`}
                      as="p"
                      value={paragraph}
                      placeholder="Write an opening paragraph..."
                      editable={isEditable}
                      onChange={(val) => onTextChange?.('introParagraph', val, idx)}
                    />
                  ))}
                </div>
              )}

              {visibleSections.length > 0 && (
                <div className="na-blog-sections mt-10 space-y-10 border-t border-slate-100 pt-8">
                  {visibleSections.map((section, idx) => (
                    <section
                      key={`section-${idx}`}
                      id={`section-${idx}`}
                      className="na-blog-section scroll-mt-28"
                    >
                      <EditableText
                        as="h2"
                        value={section.heading}
                        placeholder={`Section ${idx + 1} heading...`}
                        editable={isEditable}
                        onChange={(val) => onTextChange?.('sectionHeading', val, idx)}
                        className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-[#071B3A] sm:text-3xl"
                      />

                      {section.paragraphs.length > 0 && (
                        <div className="na-blog-section-paragraphs mt-4 space-y-4 text-base leading-relaxed text-slate-700">
                          {section.paragraphs.map((p, pIdx) => (
                            <EditableText
                              key={`section-${idx}-p-${pIdx}`}
                              as="p"
                              value={p}
                              placeholder="Write section paragraph..."
                              editable={isEditable}
                              onChange={(val) =>
                                onTextChange?.('sectionParagraph', val, idx, pIdx)
                              }
                            />
                          ))}
                        </div>
                      )}

                      {section.bullets && section.bullets.length > 0 && (
                        <ul className="na-blog-bullets mt-5 space-y-2.5 rounded-2xl border border-slate-100 bg-slate-50 p-5">
                          {section.bullets.map((bullet, bIdx) => (
                            <li
                              key={`section-${idx}-b-${bIdx}`}
                              className="na-blog-bullet flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 sm:text-base"
                            >
                              <CheckCircle2
                                size={17}
                                className="na-blog-bullet-icon mt-0.5 shrink-0 text-[#F3292C]"
                                aria-hidden="true"
                              />
                              <EditableText
                                as="span"
                                value={bullet}
                                placeholder="Write bullet point..."
                                editable={isEditable}
                                onChange={(val) =>
                                  onTextChange?.('sectionBullet', val, idx, bIdx)
                                }
                              />
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  ))}
                </div>
              )}

              {(post.keyTakeaway || isEditable) && (
                <div className="na-blog-takeaway mt-10 rounded-2xl border border-amber-200 bg-amber-50/80 p-6">
                  <p className="na-blog-takeaway-label flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F3292C]">
                    <Lightbulb size={15} aria-hidden="true" />
                    Key Takeaway
                  </p>
                  <EditableText
                    as="p"
                    value={post.keyTakeaway ?? ''}
                    placeholder="Add a memorable key takeaway..."
                    editable={isEditable}
                    onChange={(val) => onTextChange?.('keyTakeaway', val)}
                    className="na-blog-takeaway-text mt-2 font-[family-name:var(--font-playfair)] text-lg font-bold text-[#071B3A]"
                  />
                </div>
              )}

              {!isEditable && (
                <div className="na-blog-cta mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-[family-name:var(--font-playfair)] text-lg font-bold text-[#071B3A]">
                      Ready to apply this strategy to your brand?
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Schedule a discovery call with our growth strategists in Indore.
                    </p>
                  </div>
                  <Link
                    href="/contact-us"
                    className="na-blog-cta-btn inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg"
                  >
                    <span>Book Strategy Call</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              )}

              {visibleFaqs.length > 0 && (
                <section
                  id="section-faq"
                  className="na-blog-faqs mt-10 scroll-mt-28 border-t border-slate-100 pt-8"
                >
                  <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-[#071B3A] sm:text-3xl">
                    FAQs
                  </h2>
                  <div className="na-blog-faq-list mt-4 divide-y divide-slate-100">
                    {visibleFaqs.map((faq, fIdx) => (
                      <div key={`faq-${fIdx}`} className="na-blog-faq-item py-4 first:pt-0 last:pb-0">
                        <EditableText
                          as="h3"
                          value={faq.question}
                          placeholder="FAQ question..."
                          editable={isEditable}
                          onChange={(val) => onTextChange?.('faqQuestion', val, fIdx)}
                          className="text-base font-semibold leading-relaxed text-[#071B3A]"
                        />
                        <EditableText
                          as="p"
                          value={faq.answer}
                          placeholder="FAQ answer..."
                          editable={isEditable}
                          onChange={(val) => onTextChange?.('faqAnswer', val, fIdx)}
                          className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base"
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {(post.authorProfile || post.authorImage || post.author) && (() => {
                const profile = post.authorProfile
                const displayName = profile?.name || post.author || 'NextAd Team'
                const avatarSrc = post.authorImage || profile?.avatar || ''
                const hasAvatar = isDisplayableImage(avatarSrc)
                const socials = [
                  profile?.linkedin
                    ? { kind: 'linkedin' as const, label: 'LinkedIn', href: profile.linkedin }
                    : null,
                  profile?.instagram
                    ? { kind: 'instagram' as const, label: 'Instagram', href: profile.instagram }
                    : null,
                  profile?.facebook
                    ? { kind: 'facebook' as const, label: 'Facebook', href: profile.facebook }
                    : null,
                ].filter((item): item is NonNullable<typeof item> => Boolean(item))

                return (
                  <section
                    id="author-profile"
                    aria-label="About the author"
                    className="na-blog-author-section mt-10 scroll-mt-28 rounded-2xl border border-slate-200 bg-gradient-to-br from-[#F8FAFF] to-white p-6 sm:p-7"
                  >
                    <div className="na-blog-author-card flex flex-col gap-5 sm:flex-row sm:items-start">
                      <div className="na-blog-author-avatar relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-[#071B3A] text-xl font-bold text-white shadow-sm">
                        {hasAvatar ? (
                          <SmartMediaImage
                            src={avatarSrc}
                            alt={displayName}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        ) : (
                          <UserRound size={32} aria-hidden="true" />
                        )}
                      </div>

                      <div className="na-blog-author-body min-w-0 flex-1">
                        <p className="na-blog-author-eyebrow text-[11px] font-bold uppercase tracking-widest text-[#F3292C]">
                          Written By
                        </p>
                        <div className="na-blog-author-head mt-1 flex flex-wrap items-center gap-2.5">
                          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#071B3A] sm:text-2xl">
                            {displayName}
                          </h2>
                          {profile?.designation && (
                            <span className="na-blog-author-role rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700">
                              {profile.designation}
                            </span>
                          )}
                        </div>

                        {profile?.bio ? (
                          <p className="na-blog-author-bio mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                            {profile.bio}
                          </p>
                        ) : (
                          <p className="na-blog-author-bio mt-2.5 text-sm leading-relaxed text-slate-600">
                            Digital marketing &amp; growth contributor at NextAd.
                          </p>
                        )}

                        {(socials.length > 0 || (profile?.slug && !isEditable)) && (
                          <div className="na-blog-author-links mt-4 flex flex-wrap items-center gap-2.5">
                            {socials.map((item) => (
                              <a
                                key={item.kind}
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={isEditable ? (e) => e.preventDefault() : undefined}
                                className="na-blog-author-social inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#071B3A] transition-colors hover:border-[#071B3A] hover:bg-[#071B3A] hover:text-white"
                              >
                                <SocialLinkIcon kind={item.kind} />
                                <span>{item.label}</span>
                              </a>
                            ))}

                            {profile?.slug && (
                              <Link
                                href={`/author/${profile.slug}`}
                                onClick={isEditable ? (e) => e.preventDefault() : undefined}
                                className="na-blog-author-profile-btn inline-flex items-center gap-1.5 rounded-lg bg-[#071B3A] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#F3292C]"
                              >
                                <span>View Full Profile</span>
                                <ArrowRight size={13} aria-hidden="true" />
                              </Link>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </section>
                )
              })()}
            </div>
          </div>

          {/* LEFT STICKY SIDEBAR */}
          <aside
            aria-label="Article navigation and related insights"
            className="na-blog-sidebar space-y-6 lg:order-1 lg:col-span-5 lg:sticky lg:top-28"
          >
            <div className="na-blog-sidebar-card rounded-2xl border border-slate-200 bg-white p-6 text-[#071B3A] shadow-sm">
              <h2 className="font-[family-name:var(--font-playfair)] text-lg font-bold text-[#071B3A]">
                In This Article
              </h2>
              <ul className="na-blog-toc-list mt-4 max-h-[45vh] space-y-2.5 overflow-y-auto pr-2 text-sm">
                {visibleSections.map((section, idx) => (
                  <li key={`toc-${idx}`}>
                    {isEditable ? (
                      <div className="na-blog-toc-item flex items-start gap-2 text-slate-600 transition-colors hover:text-[#F3292C]">
                        <span className="na-blog-toc-num font-bold text-indigo-600">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <EditableText
                          as="span"
                          value={section.heading}
                          placeholder={`Section ${idx + 1} heading...`}
                          editable
                          onChange={(val) =>
                            onTextChange?.('sectionHeading', val, idx)
                          }
                        />
                      </div>
                    ) : (
                      <a
                        href={`#section-${idx}`}
                        className="flex items-start gap-2 text-slate-600 transition-colors hover:text-[#F3292C]"
                      >
                        <span className="na-blog-toc-num font-bold text-indigo-600">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{section.heading || `Section ${idx + 1}`}</span>
                      </a>
                    )}
                  </li>
                ))}
                {visibleFaqs.length > 0 && (
                  <li>
                    {isEditable ? (
                      <div className="na-blog-toc-item flex items-start gap-2 text-slate-600">
                        <span className="na-blog-toc-num font-bold text-indigo-600">
                          {String(visibleSections.length + 1).padStart(2, '0')}.
                        </span>
                        <span>FAQs</span>
                      </div>
                    ) : (
                      <a
                        href="#section-faq"
                        className="flex items-start gap-2 text-slate-600 transition-colors hover:text-[#F3292C]"
                      >
                        <span className="na-blog-toc-num font-bold text-indigo-600">
                          {String(visibleSections.length + 1).padStart(2, '0')}.
                        </span>
                        <span>FAQs</span>
                      </a>
                    )}
                  </li>
                )}
              </ul>
            </div>

            <div className="na-blog-sidebar-card rounded-2xl border border-slate-200 bg-white p-6 text-[#071B3A] shadow-sm">
              <h2 className="font-[family-name:var(--font-playfair)] text-lg font-bold text-[#071B3A]">
                Browse Topics
              </h2>
              <div className="na-blog-topics mt-4 space-y-3">
                {activeGroups.map((grp) => (
                  <div key={grp.group}>
                    <p className="na-blog-topic-group text-xs font-bold text-indigo-700">
                      {grp.group}
                    </p>
                    <div className="na-blog-topic-tags mt-1.5 flex flex-wrap gap-1.5">
                      {grp.items.map((item) => (
                        <Link
                          key={item}
                          href={`/blog?category=${makeBlogSlug(item)}`}
                          onClick={isEditable ? (e) => e.preventDefault() : undefined}
                          className="na-blog-topic-tag rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-[#F3292C] hover:text-[#F3292C]"
                        >
                          {item}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="na-blog-sidebar-card rounded-2xl border border-slate-200 bg-white p-6 text-[#071B3A] shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-[family-name:var(--font-playfair)] text-lg font-bold text-[#071B3A]">
                  Related Services
                </h2>
                <Link
                  href="/services"
                  onClick={isEditable ? (e) => e.preventDefault() : undefined}
                  className="text-xs font-semibold text-[#F3292C] hover:underline"
                >
                  All Services
                </Link>
              </div>
              <div className="mt-3.5 space-y-2.5">
                {getRelatedServicesForPost(post, 3).map((svc) => (
                  <Link
                    key={svc.id}
                    href={svc.href}
                    onClick={isEditable ? (e) => e.preventDefault() : undefined}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-[#071B3A] transition-colors hover:border-[#F3292C]/50 hover:text-[#F3292C]"
                  >
                    <span>{svc.anchorText}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>

            {relatedPosts.length > 0 && (
              <div className="na-blog-sidebar-card rounded-2xl border border-slate-200 bg-white p-6 text-[#071B3A] shadow-sm">
                <h2 className="font-[family-name:var(--font-playfair)] text-lg font-bold text-[#071B3A]">
                  Related Blogs
                </h2>
                <div className="na-blog-related-list mt-4 space-y-4">
                  {relatedPosts.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/blog/${rel.slug}`}
                      onClick={isEditable ? (e) => e.preventDefault() : undefined}
                      className="na-blog-related-item group flex items-start gap-3 rounded-xl p-1.5 transition-colors hover:bg-slate-50"
                    >
                      <div className="na-blog-related-thumb relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        {isDisplayableImage(rel.image) && (
                          <BlogCoverImage
                            src={rel.image}
                            alt={rel.title}
                            sizes="80px"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="na-blog-related-cat text-[11px] font-semibold text-indigo-600">
                          {rel.category}
                        </span>
                        <p className="na-blog-related-title mt-0.5 line-clamp-2 text-xs font-bold leading-snug text-[#071B3A] transition-colors group-hover:text-[#F3292C]">
                          {rel.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </article>
  )
}
