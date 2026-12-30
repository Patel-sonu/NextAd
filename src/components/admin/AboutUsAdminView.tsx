'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, ExternalLink, Eye, LoaderCircle, Save, X } from 'lucide-react'
import {
  DEFAULT_ABOUT_US_CONTENT,
  splitAboutHeadline,
  splitDescriptionParagraphs,
  type AboutUsData,
} from '@/src/lib/aboutUsDefaults'

export default function AboutUsAdminView({
  initialContent = DEFAULT_ABOUT_US_CONTENT,
}: {
  initialContent?: AboutUsData
}) {
  const [content, setContent] = useState<AboutUsData>(initialContent)
  const [saving, setSaving] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const trimmedTitle = content.title.trim()
  const trimmedDescription = content.description.trim()
  const headlineParts = splitAboutHeadline(
    trimmedTitle || DEFAULT_ABOUT_US_CONTENT.title,
  )
  const previewParagraphs = splitDescriptionParagraphs(
    trimmedDescription || DEFAULT_ABOUT_US_CONTENT.description,
  )

  async function saveContent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch('/api/admin/about-us', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: trimmedTitle,
          description: trimmedDescription,
        }),
      })

      const result = (await response.json().catch(() => null)) as {
        title?: string
        description?: string
        error?: string
        message?: string
      } | null

      if (!response.ok) {
        throw new Error(result?.error ?? 'Could not save About Us content.')
      }

      if (
        typeof result?.title === 'string' &&
        typeof result?.description === 'string'
      ) {
        setContent({ title: result.title, description: result.description })
      }

      setMessage(result?.message ?? 'Changes saved.')
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Could not save About Us content.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="na-admin-page">
      <header className="na-admin-page-header">
        <div>
          <p className="na-admin-eyebrow">ABOUT US PAGE</p>
          <h1>About Us</h1>
          <p className="na-admin-subtitle">
            Edit the visible heading and description shown on{' '}
            <code>/about-us</code>. To edit hidden <code>&lt;head&gt;</code>{' '}
            Meta Title &amp; Meta Description for search crawlers, open{' '}
            <Link href="/admin/seo" style={{ color: 'var(--na-red)', fontWeight: 600 }}>
              SEO Metadata
            </Link>
            .
          </p>
        </div>
        <div className="na-admin-service-header-actions">
          <a
            className="na-admin-button na-admin-button-secondary"
            href="/about-us"
            target="_blank"
            rel="noopener noreferrer"
          >
            View live page <ExternalLink size={15} aria-hidden="true" />
          </a>
          <button
            className="na-admin-button na-admin-button-secondary"
            type="button"
            onClick={() => setPreviewOpen(true)}
          >
            <Eye size={17} aria-hidden="true" /> Preview
          </button>
          <button
            className="na-admin-button na-admin-button-primary"
            type="submit"
            form="about-us-form"
            disabled={saving}
          >
            {saving ? (
              <LoaderCircle className="na-admin-spinner" size={16} />
            ) : (
              <Save size={16} aria-hidden="true" />
            )}
            {saving ? 'Saving' : 'Save changes'}
          </button>
        </div>
      </header>

      <form id="about-us-form" className="na-admin-form" onSubmit={saveContent}>
        <div className="na-admin-form-heading">
          <div>
            <h2>Visible page content</h2>
            <p>
              Title is rendered as the main H1 heading. Description is shown
              directly below it.
            </p>
          </div>
          <div aria-live="polite">
            {message && (
              <span className="na-admin-success">
                <Check size={15} aria-hidden="true" />
                {message}
              </span>
            )}
            {error && <span className="na-admin-error">{error}</span>}
          </div>
        </div>

        <label className="na-admin-field">
          <span>
            Title{' '}
            <small style={{ marginLeft: 8, fontWeight: 500 }}>
              ({trimmedTitle.length} / 180 chars)
            </small>
          </span>
          <input
            required
            maxLength={180}
            value={content.title}
            onChange={(event) => {
              const value = event.target.value
              setContent((prev) => ({ ...prev, title: value }))
            }}
            placeholder="Your Growth-Focused Digital Partner in Indore."
            disabled={saving}
          />
          <small>
            Main H1 heading on /about-us. The last word is highlighted in the
            brand gradient.
          </small>
        </label>

        <label className="na-admin-field">
          <span>
            Description{' '}
            <small style={{ marginLeft: 8, fontWeight: 500 }}>
              ({trimmedDescription.length} / 1500 chars)
            </small>
          </span>
          <textarea
            required
            rows={7}
            maxLength={1500}
            value={content.description}
            onChange={(event) => {
              const value = event.target.value
              setContent((prev) => ({ ...prev, description: value }))
            }}
            placeholder="Good service. Low visibility? Let's fix the gap..."
            disabled={saving}
          />
          <small>
            Supporting copy beneath the heading. Separate paragraphs with a
            blank line.
          </small>
        </label>

        <div className="na-admin-form-footer">
          <div aria-live="polite">
            {message && (
              <span className="na-admin-success">
                <Check size={15} aria-hidden="true" />
                {message}
              </span>
            )}
            {error && <span className="na-admin-error">{error}</span>}
          </div>
          <button
            className="na-admin-button na-admin-button-primary"
            type="submit"
            disabled={saving}
          >
            {saving ? (
              <LoaderCircle className="na-admin-spinner" size={16} />
            ) : (
              <Save size={16} aria-hidden="true" />
            )}
            {saving ? 'Saving' : 'Save changes'}
          </button>
        </div>
      </form>

      {previewOpen && (
        <div
          className="na-admin-preview-backdrop"
          onClick={() => setPreviewOpen(false)}
        >
          <section
            aria-labelledby="about-preview-title"
            aria-modal="true"
            className="na-admin-preview-dialog"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="na-admin-preview-toolbar">
              <div>
                <strong>About Us preview</strong>
                <span>Unsaved changes are shown</span>
              </div>
              <button
                className="na-admin-icon-button"
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close preview"
              >
                <X size={18} />
              </button>
            </div>
            <div
              className="na-admin-hero-preview"
              style={{ textAlign: 'left', placeItems: 'center start', padding: '56px 40px' }}
            >
              <div className="na-admin-preview-grid" aria-hidden="true" />
              <div className="na-admin-preview-content" style={{ width: 'min(640px, 100%)' }}>
                <p className="na-admin-preview-badge">
                  <span /> About NextAd
                </p>
                <h1 id="about-preview-title">
                  {headlineParts.lead && <>{headlineParts.lead} </>}
                  <span
                    style={{
                      background:
                        'linear-gradient(90deg, #F3292C 0%, #FF6036 55%, #FF9B00 100%)',
                      WebkitBackgroundClip: 'text',
                      color: 'transparent',
                    }}
                  >
                    {headlineParts.accent}
                  </span>
                </h1>
                <div style={{ marginTop: 22, display: 'grid', gap: 14 }}>
                  {previewParagraphs.map((paragraph, index) => (
                    <p
                      key={index}
                      className="na-admin-preview-description"
                      style={{ margin: 0, maxWidth: '38rem', textAlign: 'left', fontSize: 16 }}
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
                <div
                  className="na-admin-preview-actions"
                  style={{ justifyContent: 'flex-start' }}
                >
                  <span>See How We Work</span>
                  <span>Explore Services</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
