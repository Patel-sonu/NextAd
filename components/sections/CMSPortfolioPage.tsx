'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  LoaderCircle,
  Quote,
  TrendingUp,
} from 'lucide-react'
import SmartMediaImage from '@/components/ui/SmartMediaImage'
import { isDisplayableImage } from '@/data/cmsBlog'
import type { PortfolioItem } from '@/data/portfolio'
import { uploadImageToMedia } from '@/src/components/admin/imageUpload'
import { sanitizeHttpUrl } from '@/src/lib/url'

export type PortfolioPreviewField =
  | 'title'
  | 'client'
  | 'category'
  | 'industry'
  | 'metricLabel'
  | 'metricValue'
  | 'summary'
  | 'challenge'
  | 'solution'
  | 'deliverable'
  | 'resultLabel'
  | 'resultValue'
  | 'sectionHeading'
  | 'sectionParagraph'
  | 'sectionBullet'
  | 'testimonialQuote'
  | 'testimonialAuthor'

function EditableText({
  as: Tag,
  value,
  placeholder,
  className,
  editable,
  onChange,
}: {
  as: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'blockquote'
  value: string
  placeholder?: string
  className?: string
  editable: boolean
  onChange?: (next: string) => void
}) {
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

export default function CMSPortfolioPage({
  item,
  relatedItems = [],
  onTextChange,
  onImageChange,
}: {
  item: PortfolioItem
  relatedItems?: PortfolioItem[]
  onTextChange?: (
    field: PortfolioPreviewField,
    value: string,
    index?: number,
    nestedIndex?: number,
  ) => void
  onImageChange?: (nextImage: string) => void
}) {
  const isEditable = Boolean(onTextChange)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const hasImage = isDisplayableImage(item.image)

  const visibleDeliverables = isEditable
    ? item.deliverables
    : item.deliverables.filter(Boolean)
  const visibleResults = isEditable
    ? item.results
    : item.results.filter((r) => r.label.trim() || r.value.trim())
  const visibleSections = isEditable
    ? item.sections
    : item.sections.filter(
        (s) =>
          s.heading.trim() || s.paragraphs.some(Boolean) || s.bullets.some(Boolean),
      )
  const visibleGallery = item.gallery.filter(
    (img) => isDisplayableImage(img) && img !== item.image,
  )

  async function handlePreviewImagePick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !onImageChange) return
    setUploadingPhoto(true)
    setPhotoError('')
    try {
      const nextUrl = await uploadImageToMedia(file, item.title, { normalizeSize: true })
      onImageChange(nextUrl)
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not upload photo.')
    } finally {
      setUploadingPhoto(false)
    }
  }

  return (
    <article
      className={`${isEditable ? 'na-admin-portfolio-live-preview ' : ''}min-h-screen bg-[#030814] pb-24 text-white sm:pb-32`}
    >
      <header className="na-pf-hero relative overflow-hidden border-b border-white/10 bg-[#07152E] pb-14 pt-28 sm:pb-20 sm:pt-36">
        <div className="na-pf-container mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="na-pf-breadcrumb mb-7 flex flex-wrap items-center gap-2 text-xs text-white/60 sm:text-sm"
          >
            <Link
              href="/"
              onClick={isEditable ? (e) => e.preventDefault() : undefined}
              className="transition-colors hover:text-white"
            >
              Home
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link
              href="/portfolio"
              onClick={isEditable ? (e) => e.preventDefault() : undefined}
              className="transition-colors hover:text-white"
            >
              Portfolio
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page" className="font-medium text-white/90">
              {item.title || 'Case Study'}
            </span>
          </nav>

          <div className="na-pf-hero-grid grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <div className="na-pf-badges flex flex-wrap items-center gap-3">
                <EditableText
                  as="span"
                  value={item.category}
                  placeholder="Category"
                  editable={isEditable}
                  onChange={(val) => onTextChange?.('category', val)}
                  className="na-pf-cat-pill rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white/85"
                />
                {(item.metricValue || isEditable) && (
                  <span className="na-pf-metric-pill inline-flex items-center gap-1.5 rounded-full border border-[#FF9B00]/35 bg-[#FF9B00]/15 px-3.5 py-1 text-xs font-bold text-[#FF9B00]">
                    <TrendingUp size={13} aria-hidden="true" />
                    <EditableText
                      as="span"
                      value={item.metricValue}
                      placeholder="Key Metric (e.g. 3.4x Calls)"
                      editable={isEditable}
                      onChange={(val) => onTextChange?.('metricValue', val)}
                    />
                  </span>
                )}
              </div>

              <EditableText
                as="h1"
                value={item.title}
                placeholder="Project title..."
                editable={isEditable}
                onChange={(val) => onTextChange?.('title', val)}
                className="mt-5 font-[family-name:var(--font-playfair)] text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl"
              />

              <EditableText
                as="p"
                value={item.summary}
                placeholder="Short project summary..."
                editable={isEditable}
                onChange={(val) => onTextChange?.('summary', val)}
                className="na-pf-summary mt-5 text-base leading-relaxed text-white/75 sm:text-lg"
              />

              <div className="na-pf-meta mt-7 flex flex-wrap items-center gap-6 border-t border-white/10 pt-5 text-sm text-white/70">
                <div>
                  <span className="na-pf-meta-label block text-[11px] uppercase tracking-wider text-white/45">
                    Client
                  </span>
                  <EditableText
                    as="span"
                    value={item.client}
                    placeholder="Client name"
                    editable={isEditable}
                    onChange={(val) => onTextChange?.('client', val)}
                    className="font-semibold text-white"
                  />
                </div>
                <div>
                  <span className="na-pf-meta-label block text-[11px] uppercase tracking-wider text-white/45">
                    Industry
                  </span>
                  <EditableText
                    as="span"
                    value={item.industry}
                    placeholder="Industry"
                    editable={isEditable}
                    onChange={(val) => onTextChange?.('industry', val)}
                    className="font-semibold text-white"
                  />
                </div>
                {sanitizeHttpUrl(item.liveUrl) && !isEditable && (
                  <a
                    href={sanitizeHttpUrl(item.liveUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#F3292C] sm:ml-auto"
                  >
                    Visit Project <ExternalLink size={13} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            {(hasImage || isEditable) && (
              <div className="na-pf-cover-wrap relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0C1D3D] shadow-2xl">
                {hasImage ? (
                  <SmartMediaImage
                    src={item.image}
                    alt={item.title || 'Portfolio cover'}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="na-pf-cover-empty flex h-full w-full items-center justify-center text-sm text-white/60">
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
                    <span>{uploadingPhoto ? 'Uploading...' : 'Change photo'}</span>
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

      <div className="na-pf-container mx-auto max-w-[1360px] px-4 py-10 sm:px-8 sm:py-16 lg:px-10">
        {/* Key Results Strip */}
        {visibleResults.length > 0 && (
          <section
            aria-label="Key project outcomes"
            className="na-pf-results-grid mb-12 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            {visibleResults.map((metric, idx) => (
              <div
                key={`metric-${idx}`}
                className="na-pf-result-card rounded-2xl border border-white/10 bg-[#0A1936] p-6"
              >
                <EditableText
                  as="p"
                  value={metric.value}
                  placeholder="3.4x"
                  editable={isEditable}
                  onChange={(val) => onTextChange?.('resultValue', val, idx)}
                  className="na-pf-result-value font-[family-name:var(--font-playfair)] text-3xl font-extrabold text-[#FF9B00]"
                />
                <EditableText
                  as="p"
                  value={metric.label}
                  placeholder="Outcome label"
                  editable={isEditable}
                  onChange={(val) => onTextChange?.('resultLabel', val, idx)}
                  className="na-pf-result-label mt-1.5 text-sm font-medium text-white/70"
                />
              </div>
            ))}
          </section>
        )}

        {/* Challenge & Solution */}
        {(item.challenge || item.solution || isEditable) && (
          <section className="na-pf-two-col grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="na-pf-panel rounded-2xl border border-white/10 bg-[#091731] p-7">
              <p className="na-pf-eyebrow text-xs font-bold uppercase tracking-widest text-[#F3292C]">
                The Challenge
              </p>
              <EditableText
                as="p"
                value={item.challenge}
                placeholder="Describe the client's challenge..."
                editable={isEditable}
                onChange={(val) => onTextChange?.('challenge', val)}
                className="na-pf-body-text mt-3 text-base leading-relaxed text-white/80"
              />
            </div>

            <div className="na-pf-panel rounded-2xl border border-white/10 bg-[#091731] p-7">
              <p className="na-pf-eyebrow text-xs font-bold uppercase tracking-widest text-[#FF9B00]">
                Our Solution
              </p>
              <EditableText
                as="p"
                value={item.solution}
                placeholder="Describe the strategy & execution..."
                editable={isEditable}
                onChange={(val) => onTextChange?.('solution', val)}
                className="na-pf-body-text mt-3 text-base leading-relaxed text-white/80"
              />
            </div>
          </section>
        )}

        {/* Deliverables & Breakdown Sections */}
        <div className="na-pf-main-grid mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {visibleDeliverables.length > 0 && (
            <aside className="na-pf-deliverables rounded-2xl border border-white/10 bg-[#091731] p-7 lg:col-span-4">
              <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white">
                Key Deliverables
              </h2>
              <ul className="na-pf-deliverables-list mt-5 space-y-3">
                {visibleDeliverables.map((deliv, idx) => (
                  <li
                    key={`deliv-${idx}`}
                    className="na-pf-deliverable-item flex items-start gap-2.5 text-sm leading-relaxed text-white/80"
                  >
                    <CheckCircle2
                      size={16}
                      className="na-pf-check mt-0.5 shrink-0 text-[#FF9B00]"
                      aria-hidden="true"
                    />
                    <EditableText
                      as="span"
                      value={deliv}
                      placeholder="Deliverable item..."
                      editable={isEditable}
                      onChange={(val) => onTextChange?.('deliverable', val, idx)}
                    />
                  </li>
                ))}
              </ul>
            </aside>
          )}

          <div
            className={`na-pf-sections space-y-8 ${
              visibleDeliverables.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12'
            }`}
          >
            {visibleSections.map((section, idx) => (
              <section
                key={`pf-sec-${idx}`}
                className="na-pf-section-card rounded-2xl border border-white/10 bg-[#091731] p-7"
              >
                <EditableText
                  as="h2"
                  value={section.heading}
                  placeholder={`Section ${idx + 1} heading...`}
                  editable={isEditable}
                  onChange={(val) => onTextChange?.('sectionHeading', val, idx)}
                  className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-white"
                />
                {section.paragraphs.length > 0 && (
                  <div className="na-pf-section-paragraphs mt-4 space-y-3 text-base leading-relaxed text-white/75">
                    {section.paragraphs.map((p, pIdx) => (
                      <EditableText
                        key={`pf-sec-${idx}-p-${pIdx}`}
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
                {section.bullets.length > 0 && (
                  <ul className="na-pf-bullets mt-5 space-y-2.5 border-t border-white/10 pt-4">
                    {section.bullets.map((bullet, bIdx) => (
                      <li
                        key={`pf-sec-${idx}-b-${bIdx}`}
                        className="na-pf-bullet flex items-start gap-2.5 text-sm text-white/80"
                      >
                        <CheckCircle2
                          size={15}
                          className="na-pf-check-red mt-0.5 shrink-0 text-[#F3292C]"
                          aria-hidden="true"
                        />
                        <EditableText
                          as="span"
                          value={bullet}
                          placeholder="Bullet point..."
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

            {/* Gallery (uniform 16:10 frames) */}
            {visibleGallery.length > 0 && (
              <section className="na-pf-gallery">
                <h2 className="mb-4 font-[family-name:var(--font-playfair)] text-2xl font-bold text-white">
                  Project Gallery
                </h2>
                <div className="na-pf-gallery-grid grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {visibleGallery.map((imgSrc, gIdx) => (
                    <div
                      key={`gal-${gIdx}`}
                      className="na-pf-gallery-frame relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/15 bg-[#0C1D3D]"
                    >
                      <SmartMediaImage
                        src={imgSrc}
                        alt={`${item.title} gallery ${gIdx + 1}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Testimonial */}
            {(item.testimonialQuote || isEditable) && (
              <div className="na-pf-quote-card rounded-2xl border border-[#FF9B00]/30 bg-gradient-to-br from-[#0D1E3E] to-[#071327] p-7">
                <Quote size={22} className="na-pf-quote-icon text-[#FF9B00]" aria-hidden="true" />
                <EditableText
                  as="blockquote"
                  value={item.testimonialQuote ?? ''}
                  placeholder="Optional client testimonial quote..."
                  editable={isEditable}
                  onChange={(val) => onTextChange?.('testimonialQuote', val)}
                  className="na-pf-quote-text mt-3 font-[family-name:var(--font-playfair)] text-lg italic leading-relaxed text-white"
                />
                <EditableText
                  as="p"
                  value={item.testimonialAuthor ?? ''}
                  placeholder="Client name & role"
                  editable={isEditable}
                  onChange={(val) => onTextChange?.('testimonialAuthor', val)}
                  className="na-pf-quote-author mt-3 text-xs font-bold uppercase tracking-wider text-[#FF9B00]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Bottom CTA & Related Projects on public view */}
        {!isEditable && (
          <>
            <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-2xl border border-white/15 bg-[#0A1936] p-7 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-white">
                  Want similar growth results for your business?
                </h2>
                <p className="mt-1 text-sm text-white/70">
                  Book a free strategy call with the NextAd team in Indore.
                </p>
              </div>
              <Link
                href="/contact-us"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5"
              >
                Book Strategy Call <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>

            {relatedItems.length > 0 && (
              <section className="mt-16 border-t border-white/10 pt-12">
                <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-white sm:text-3xl">
                  More Portfolio Work
                </h2>
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                  {relatedItems.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/portfolio/${rel.slug}`}
                      className="group overflow-hidden rounded-2xl border border-white/10 bg-[#091731] transition-colors hover:border-[#FF9B00]/50"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E1930]">
                        {isDisplayableImage(rel.image) && (
                          <SmartMediaImage
                            src={rel.image}
                            alt={rel.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                      </div>
                      <div className="p-5">
                        <span className="text-xs font-semibold text-[#FF9B00]">
                          {rel.category}
                        </span>
                        <h3 className="mt-1.5 font-[family-name:var(--font-playfair)] text-lg font-bold text-white group-hover:text-[#F3292C]">
                          {rel.title}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </article>
  )
}
