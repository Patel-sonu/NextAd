'use client'

import { useEffect, useState } from 'react'
import { Check, Eye, LoaderCircle, Save, X } from 'lucide-react'

type HeroContent = {
  title: string
  description: string
}

const defaults: HeroContent = {
  title: 'Digital Marketing Agency in Indore That Drives Business Growth',
  description:
    'Grow your business with data-driven digital marketing strategies designed to increase online visibility, attract the right audience, and generate qualified leads.',
}

export default function HeroEditForm() {
  const [content, setContent] = useState(defaults)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadContent() {
      try {
        const response = await fetch('/api/globals/hero-section?depth=0', {
          credentials: 'same-origin',
          signal: controller.signal,
        })

        if (!response.ok) throw new Error('Could not load Hero Section.')

        const data = (await response.json()) as Partial<HeroContent>
        setContent({
          title: typeof data.title === 'string' ? data.title : defaults.title,
          description: typeof data.description === 'string' ? data.description : defaults.description,
        })
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(loadError instanceof Error ? loadError.message : 'Could not load Hero Section.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadContent()
    return () => controller.abort()
  }, [])

  async function saveContent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch('/api/globals/hero-section', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      })

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { errors?: { message?: string }[] } | null
        throw new Error(result?.errors?.[0]?.message ?? 'Could not save Hero Section.')
      }

      setMessage('Changes saved.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save Hero Section.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="na-admin-page">
      <header className="na-admin-page-header">
        <div>
          <p className="na-admin-eyebrow">HOMEPAGE</p>
          <h1>Hero Section</h1>
          <p className="na-admin-subtitle">Edit the first message visitors see on your website.</p>
        </div>
        <button className="na-admin-button na-admin-button-secondary" type="button" onClick={() => setPreviewOpen(true)}>
          <Eye size={17} aria-hidden="true" /> Preview
        </button>
      </header>

      <form className="na-admin-form" onSubmit={saveContent}>
        <div className="na-admin-form-heading">
          <div>
            <h2>Homepage messaging</h2>
            <p>Keep the headline concise and the description focused on customer outcomes.</p>
          </div>
          {loading && <LoaderCircle className="na-admin-spinner" size={18} aria-label="Loading" />}
        </div>

        <label className="na-admin-field">
          <span>Title</span>
          <input required maxLength={180} value={content.title} onChange={(event) => setContent({ ...content, title: event.target.value })} disabled={loading || saving} />
          <small>Main homepage heading</small>
        </label>

        <label className="na-admin-field">
          <span>Description</span>
          <textarea required rows={5} maxLength={500} value={content.description} onChange={(event) => setContent({ ...content, description: event.target.value })} disabled={loading || saving} />
          <small>Supporting copy shown beneath the heading</small>
        </label>

        <div className="na-admin-form-footer">
          <div aria-live="polite">
            {message && <span className="na-admin-success"><Check size={15} />{message}</span>}
            {error && <span className="na-admin-error">{error}</span>}
          </div>
          <button className="na-admin-button na-admin-button-primary" type="submit" disabled={loading || saving}>
            {saving ? <LoaderCircle className="na-admin-spinner" size={16} /> : <Save size={16} aria-hidden="true" />}
            {saving ? 'Saving' : 'Save changes'}
          </button>
        </div>
      </form>

      {previewOpen && (
        <div className="na-admin-preview-backdrop" onClick={() => setPreviewOpen(false)}>
          <section aria-labelledby="hero-preview-title" aria-modal="true" className="na-admin-preview-dialog" onClick={(event) => event.stopPropagation()} role="dialog">
            <div className="na-admin-preview-toolbar">
              <div><strong>Homepage preview</strong><span>Unsaved changes are shown</span></div>
              <button className="na-admin-icon-button" type="button" onClick={() => setPreviewOpen(false)} aria-label="Close preview"><X size={18} /></button>
            </div>
            <div className="na-admin-hero-preview">
              <div className="na-admin-preview-grid" aria-hidden="true" />
              <div className="na-admin-preview-content">
                <p className="na-admin-preview-badge"><span /> NEXTAD <i>| GROW BEYOND LIMITS.</i></p>
                <h1 id="hero-preview-title">{content.title}</h1>
                <p className="na-admin-preview-description">{content.description}</p>
                <div className="na-admin-preview-actions"><span>Book a Free Strategy Call</span><span>Explore Our Services</span></div>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}