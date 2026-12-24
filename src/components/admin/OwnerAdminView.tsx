'use client'

import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ExternalLink,
  Eye,
  ImagePlus,
  LoaderCircle,
  Plus,
  Save,
  X,
} from 'lucide-react'
import OwnerSection, {
  type OwnerPreviewField,
} from '@/components/sections/OwnerSection'
import { isDisplayableImage } from '@/data/cmsBlog'
import {
  defaultOwnerProfile,
  parseOwnerProfile,
  type OwnerExperience,
  type OwnerHighlight,
  type OwnerProfileData,
  type OwnerProject,
} from '@/data/ownerProfile'
import { uploadImageToMedia } from './imageUpload'

type ToastState = {
  id: number
  kind: 'success' | 'error'
  text: string
} | null

export default function OwnerAdminView({
  initialProfile,
}: {
  initialProfile?: OwnerProfileData
}) {
  const [profile, setProfile] = useState<OwnerProfileData>(
    initialProfile ?? defaultOwnerProfile,
  )
  const [loading, setLoading] = useState(!initialProfile)
  const [saving, setSaving] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [toast, setToast] = useState<ToastState>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastSeqRef = useRef(0)

  function showToast(text: string, kind: 'success' | 'error' = 'success') {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastSeqRef.current += 1
    const id = toastSeqRef.current
    setToast({ id, kind, text })
    toastTimerRef.current = setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, 4000)
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (initialProfile) return
    const controller = new AbortController()
    void fetch('/api/owner-profile', {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error('Could not load Owner Profile.')
        return res.json() as Promise<Record<string, unknown>>
      })
      .then((data) => {
        if (!controller.signal.aborted) {
          setProfile(parseOwnerProfile(data))
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Could not load Owner Profile.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [initialProfile])

  function update<K extends keyof OwnerProfileData>(
    key: K,
    value: OwnerProfileData[K],
  ) {
    setProfile((current) => ({ ...current, [key]: value }))
  }

  function updateHighlight(index: number, patch: Partial<OwnerHighlight>) {
    update(
      'highlights',
      profile.highlights.map((h, i) => (i === index ? { ...h, ...patch } : h)),
    )
  }

  function updateExperience(index: number, patch: Partial<OwnerExperience>) {
    update(
      'experiences',
      profile.experiences.map((exp, i) =>
        i === index ? { ...exp, ...patch } : exp,
      ),
    )
  }

  function updateProject(index: number, patch: Partial<OwnerProject>) {
    update(
      'projects',
      profile.projects.map((proj, i) =>
        i === index ? { ...proj, ...patch } : proj,
      ),
    )
  }

  function updatePreviewText(
    field: OwnerPreviewField,
    value: string,
    index?: number,
  ) {
    if (
      field === 'eyebrow' ||
      field === 'headingPrefix' ||
      field === 'headingHighlight' ||
      field === 'name' ||
      field === 'role' ||
      field === 'company' ||
      field === 'location' ||
      field === 'experienceYears' ||
      field === 'quote' ||
      field === 'bio'
    ) {
      update(field, value)
    } else if (field === 'highlightValue' && index !== undefined) {
      updateHighlight(index, { value })
    } else if (field === 'highlightLabel' && index !== undefined) {
      updateHighlight(index, { label: value })
    } else if (field === 'experienceRole' && index !== undefined) {
      updateExperience(index, { role: value })
    } else if (field === 'experiencePeriod' && index !== undefined) {
      updateExperience(index, { period: value })
    } else if (field === 'experienceOrg' && index !== undefined) {
      updateExperience(index, { org: value })
    } else if (field === 'experienceSummary' && index !== undefined) {
      updateExperience(index, { summary: value })
    } else if (field === 'projectCategory' && index !== undefined) {
      updateProject(index, { category: value })
    } else if (field === 'projectMetric' && index !== undefined) {
      updateProject(index, { metric: value })
    } else if (field === 'projectTitle' && index !== undefined) {
      updateProject(index, { title: value })
    } else if (field === 'projectSummary' && index !== undefined) {
      updateProject(index, { summary: value })
    }
  }

  async function handlePhotoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploadingPhoto(true)
    setError('')
    try {
      const url = await uploadImageToMedia(file, profile.name || 'Founder portrait', {
        normalizeSize: true,
        width: 900,
        height: 1200,
      })
      update('photo', url)
      showToast('Portrait photo normalized (900×1200 WebP) & uploaded.')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not upload portrait photo.'
      setError(msg)
      showToast(msg, 'error')
    } finally {
      setUploadingPhoto(false)
    }
  }

  async function saveProfile(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    if (!profile.name.trim()) {
      setError('Enter the founder / owner name before saving.')
      return
    }
    setSaving(true)
    setMessage('')
    setError('')

    const body: OwnerProfileData = {
      ...profile,
      name: profile.name.trim(),
      highlights: profile.highlights.filter((h) => h.label.trim() || h.value.trim()),
      skills: profile.skills.map((s) => s.trim()).filter(Boolean),
      experiences: profile.experiences.filter(
        (exp) => exp.role.trim() || exp.org.trim() || exp.summary.trim(),
      ),
      projects: profile.projects.filter(
        (p) => p.title.trim() || p.category.trim() || p.summary.trim(),
      ),
    }

    try {
      const response = await fetch('/api/owner-profile', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as {
          error?: string
          errors?: { message?: string }[]
        } | null
        throw new Error(
          result?.error ??
            result?.errors?.[0]?.message ??
            'Could not save Owner Profile.',
        )
      }

      const raw = (await response.json()) as {
        result?: Record<string, unknown>
      } & Record<string, unknown>
      setProfile(parseOwnerProfile(raw.result ?? raw))
      setMessage('Owner profile saved and synced with Homepage & About Us.')
      showToast('Owner profile saved.')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save Owner Profile.'
      setError(msg)
      showToast(msg, 'error')
    } finally {
      setSaving(false)
    }
  }

  const toastPortal = toast ? (
    <div
      className={`na-admin-toast ${toast.kind === 'error' ? 'is-error' : 'is-success'}`}
      role="status"
      aria-live="polite"
    >
      <span className="na-admin-toast-icon">
        {toast.kind === 'error' ? <AlertTriangle size={16} /> : <Check size={16} />}
      </span>
      <span>{toast.text}</span>
      <button
        type="button"
        className="na-admin-toast-close"
        aria-label="Dismiss notification"
        onClick={() => setToast(null)}
      >
        <X size={14} />
      </button>
    </div>
  ) : null

  if (previewOpen) {
    return (
      <div className="na-admin-page na-admin-full-preview">
        {toastPortal}
        <header className="na-admin-page-header">
          <div>
            <p className="na-admin-eyebrow">LIVE OWNER SECTION PREVIEW</p>
            <h1>{profile.name || 'Owner Profile'}</h1>
            <p className="na-admin-subtitle">
              Click any text or the portrait photo to edit directly in the preview. Changes reflect on Homepage &amp; About Us after saving.
            </p>
          </div>
          <button
            className="na-admin-button na-admin-button-secondary"
            type="button"
            onClick={() => setPreviewOpen(false)}
          >
            <ArrowLeft size={16} aria-hidden="true" /> Edit form
          </button>
        </header>

        <div className="na-admin-blog-preview-frame">
          <OwnerSection
            profile={profile}
            onTextChange={updatePreviewText}
            onImageChange={(nextPhoto) => update('photo', nextPhoto)}
          />
        </div>

        <footer className="na-admin-preview-actionbar">
          <div className="na-admin-preview-action-message" aria-live="polite">
            {message && (
              <span className="na-admin-success">
                <Check size={15} />
                {message}
              </span>
            )}
            {error && (
              <span className="na-admin-error" role="alert">
                {error}
              </span>
            )}
          </div>
          <div className="na-admin-preview-action-buttons">
            <button
              className="na-admin-button na-admin-button-secondary"
              type="button"
              onClick={() => setPreviewOpen(false)}
              disabled={saving}
            >
              Back to form
            </button>
            <button
              className="na-admin-button na-admin-button-primary"
              type="button"
              onClick={() => void saveProfile()}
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
        </footer>
      </div>
    )
  }

  return (
    <main className="na-admin-page">
      {toastPortal}

      <header className="na-admin-page-header">
        <div>
          <p className="na-admin-eyebrow">FOUNDER &amp; ABOUT US</p>
          <h1>Owner Profile</h1>
          <p className="na-admin-subtitle">
            Manage the &ldquo;Meet the Founder&rdquo; section shown on your Homepage and About Us page.
          </p>
        </div>
        <div className="na-admin-service-header-actions">
          <a
            className="na-admin-button na-admin-button-secondary"
            href="/#founder"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={15} aria-hidden="true" /> View on Homepage
          </a>
          <button
            className="na-admin-button na-admin-button-secondary"
            type="button"
            onClick={() => setPreviewOpen(true)}
            disabled={loading}
          >
            <Eye size={16} aria-hidden="true" /> Live preview
          </button>
        </div>
      </header>

      <form className="na-admin-form na-admin-service-form" onSubmit={saveProfile}>
        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Identity &amp; section heading</h2>
              <p>Founder name, role, location, experience badge, and main heading.</p>
            </div>
            {loading && <LoaderCircle className="na-admin-spinner" size={18} />}
          </div>
          <div className="na-admin-editor-grid">
            <label className="na-admin-field">
              <span>Founder name</span>
              <input
                required
                value={profile.name}
                onChange={(e) => update('name', e.target.value)}
              />
            </label>
            <label className="na-admin-field">
              <span>Role / Title</span>
              <input
                value={profile.role}
                onChange={(e) => update('role', e.target.value)}
              />
            </label>
            <label className="na-admin-field">
              <span>Company</span>
              <input
                value={profile.company}
                onChange={(e) => update('company', e.target.value)}
              />
            </label>
            <label className="na-admin-field">
              <span>Location</span>
              <input
                value={profile.location}
                onChange={(e) => update('location', e.target.value)}
              />
            </label>
            <label className="na-admin-field">
              <span>Experience badge</span>
              <input
                placeholder="6+ Years"
                value={profile.experienceYears}
                onChange={(e) => update('experienceYears', e.target.value)}
              />
            </label>
            <label className="na-admin-field">
              <span>Eyebrow pill</span>
              <input
                placeholder="Meet the Founder"
                value={profile.eyebrow}
                onChange={(e) => update('eyebrow', e.target.value)}
              />
            </label>
            <label className="na-admin-field">
              <span>Heading (first part)</span>
              <input
                value={profile.headingPrefix}
                onChange={(e) => update('headingPrefix', e.target.value)}
              />
            </label>
            <label className="na-admin-field">
              <span>Heading (highlighted part)</span>
              <input
                value={profile.headingHighlight}
                onChange={(e) => update('headingHighlight', e.target.value)}
              />
            </label>
            <label className="na-admin-field">
              <span>Founder phone number (optional)</span>
              <input
                type="tel"
                placeholder="e.g. +91 00000 00000"
                value={profile.phone ?? ''}
                onChange={(e) => update('phone', e.target.value)}
              />
              <small>Separate from the website contact number.</small>
            </label>
            <label className="na-admin-field">
              <span>Founder WhatsApp number (optional)</span>
              <input
                type="tel"
                inputMode="numeric"
                placeholder="e.g. 910000000000"
                value={profile.whatsappNumber ?? ''}
                onChange={(e) => update('whatsappNumber', e.target.value)}
              />
              <small>Include country code without &ldquo;+&rdquo; (e.g. 919876500000).</small>
            </label>
            <label className="na-admin-field na-admin-field-wide">
              <span>Founder email (optional)</span>
              <input
                type="email"
                placeholder="name@example.com"
                value={profile.email ?? ''}
                onChange={(e) => update('email', e.target.value)}
              />
            </label>
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Founder portrait photo (900×1200 WebP)</h2>
              <p>
                Uploaded portrait photos are automatically normalized to 3:4 portrait (900×1200 WebP) and saved in Supabase Storage.
              </p>
            </div>
            <label className="na-admin-button na-admin-button-secondary">
              {uploadingPhoto ? (
                <LoaderCircle className="na-admin-spinner" size={16} />
              ) : (
                <ImagePlus size={16} aria-hidden="true" />
              )}
              <span>{uploadingPhoto ? 'Uploading...' : 'Upload portrait'}</span>
              <input
                type="file"
                accept="image/*,.webp"
                hidden
                onChange={(e) => void handlePhotoUpload(e)}
              />
            </label>
          </div>

          <div className="na-admin-portrait-editor">
            <div className="na-admin-portrait-preview-box">
              {isDisplayableImage(profile.photo) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.photo} alt={profile.name} />
              ) : (
                <span>No portrait selected</span>
              )}
            </div>
            <div className="na-admin-photo-controls">
              <label className="na-admin-field">
                <span>Portrait photo path or URL</span>
                <input
                  value={profile.photo}
                  onChange={(e) => update('photo', e.target.value)}
                />
                <small>Supports WebP, PNG, JPG stored in Supabase Storage.</small>
              </label>
              <label className="na-admin-field">
                <span>Leadership &amp; vision bio</span>
                <textarea
                  rows={4}
                  value={profile.bio}
                  onChange={(e) => update('bio', e.target.value)}
                />
              </label>
              <label className="na-admin-field">
                <span>Founder quote</span>
                <textarea
                  rows={3}
                  value={profile.quote}
                  onChange={(e) => update('quote', e.target.value)}
                />
              </label>
            </div>
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Key highlights &amp; core expertise</h2>
              <p>3 highlight boxes and skill tags shown inside the bio card.</p>
            </div>
            <button
              type="button"
              className="na-admin-button na-admin-button-secondary"
              onClick={() =>
                update('highlights', [
                  ...profile.highlights,
                  { label: '', value: '' },
                ])
              }
            >
              <Plus size={15} /> Add highlight
            </button>
          </div>

          <div className="na-admin-repeat-list">
            {profile.highlights.map((item, idx) => (
              <div className="na-admin-inline-item" key={`hl-${idx}`}>
                <label className="na-admin-field">
                  <span>Value</span>
                  <input
                    value={item.value}
                    onChange={(e) => updateHighlight(idx, { value: e.target.value })}
                  />
                </label>
                <label className="na-admin-field">
                  <span>Label</span>
                  <input
                    value={item.label}
                    onChange={(e) => updateHighlight(idx, { label: e.target.value })}
                  />
                </label>
                <button
                  type="button"
                  className="na-admin-remove-button"
                  style={{ position: 'static' }}
                  onClick={() =>
                    update(
                      'highlights',
                      profile.highlights.filter((_, i) => i !== idx),
                    )
                  }
                  aria-label={`Remove highlight ${idx + 1}`}
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>

          <label className="na-admin-field">
            <span>Core expertise skills</span>
            <textarea
              rows={3}
              value={profile.skills.join('\n')}
              onChange={(e) => update('skills', e.target.value.split('\n'))}
            />
            <small>Write one skill per line.</small>
          </label>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Work experience</h2>
              <p>Entries shown under the &ldquo;Work Experience&rdquo; tab.</p>
            </div>
            <button
              type="button"
              className="na-admin-button na-admin-button-secondary"
              onClick={() =>
                update('experiences', [
                  ...profile.experiences,
                  { period: '', role: '', org: '', summary: '' },
                ])
              }
            >
              <Plus size={15} /> Add experience
            </button>
          </div>
          <div className="na-admin-repeat-list">
            {profile.experiences.map((exp, idx) => (
              <fieldset className="na-admin-repeat-item" key={`exp-${idx}`}>
                <legend>Experience {idx + 1}</legend>
                <button
                  type="button"
                  className="na-admin-remove-button"
                  onClick={() =>
                    update(
                      'experiences',
                      profile.experiences.filter((_, i) => i !== idx),
                    )
                  }
                  aria-label={`Remove experience ${idx + 1}`}
                >
                  <X size={16} />
                </button>
                <div className="na-admin-editor-grid">
                  <label className="na-admin-field">
                    <span>Role</span>
                    <input
                      value={exp.role}
                      onChange={(e) =>
                        updateExperience(idx, { role: e.target.value })
                      }
                    />
                  </label>
                  <label className="na-admin-field">
                    <span>Period</span>
                    <input
                      placeholder="2023 — Present"
                      value={exp.period}
                      onChange={(e) =>
                        updateExperience(idx, { period: e.target.value })
                      }
                    />
                  </label>
                  <label className="na-admin-field na-admin-field-wide">
                    <span>Organization</span>
                    <input
                      value={exp.org}
                      onChange={(e) =>
                        updateExperience(idx, { org: e.target.value })
                      }
                    />
                  </label>
                  <label className="na-admin-field na-admin-field-wide">
                    <span>Summary</span>
                    <textarea
                      rows={2}
                      value={exp.summary}
                      onChange={(e) =>
                        updateExperience(idx, { summary: e.target.value })
                      }
                    />
                  </label>
                </div>
              </fieldset>
            ))}
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Key projects (Founder highlights)</h2>
              <p>Entries shown under the &ldquo;Key Projects&rdquo; tab in the Founder section.</p>
            </div>
            <button
              type="button"
              className="na-admin-button na-admin-button-secondary"
              onClick={() =>
                update('projects', [
                  ...profile.projects,
                  { category: '', title: '', metric: '', summary: '' },
                ])
              }
            >
              <Plus size={15} /> Add project
            </button>
          </div>
          <div className="na-admin-repeat-list">
            {profile.projects.map((proj, idx) => (
              <fieldset className="na-admin-repeat-item" key={`proj-${idx}`}>
                <legend>Project {idx + 1}</legend>
                <button
                  type="button"
                  className="na-admin-remove-button"
                  onClick={() =>
                    update(
                      'projects',
                      profile.projects.filter((_, i) => i !== idx),
                    )
                  }
                  aria-label={`Remove project ${idx + 1}`}
                >
                  <X size={16} />
                </button>
                <div className="na-admin-editor-grid">
                  <label className="na-admin-field">
                    <span>Title</span>
                    <input
                      value={proj.title}
                      onChange={(e) =>
                        updateProject(idx, { title: e.target.value })
                      }
                    />
                  </label>
                  <label className="na-admin-field">
                    <span>Category</span>
                    <input
                      value={proj.category}
                      onChange={(e) =>
                        updateProject(idx, { category: e.target.value })
                      }
                    />
                  </label>
                  <label className="na-admin-field">
                    <span>Result metric</span>
                    <input
                      value={proj.metric}
                      onChange={(e) =>
                        updateProject(idx, { metric: e.target.value })
                      }
                    />
                  </label>
                  <label className="na-admin-field na-admin-field-wide">
                    <span>Summary</span>
                    <textarea
                      rows={2}
                      value={proj.summary}
                      onChange={(e) =>
                        updateProject(idx, { summary: e.target.value })
                      }
                    />
                  </label>
                </div>
              </fieldset>
            ))}
          </div>
        </section>

        <div className="na-admin-form-footer na-admin-service-form-footer">
          <span className="na-admin-empty-hint">
            Saves directly to Payload &amp; updates Homepage and About Us immediately.
          </span>
          <div className="na-admin-save-actions" aria-live="polite">
            {message && (
              <span className="na-admin-success">
                <Check size={15} />
                {message}
              </span>
            )}
            {error && (
              <span className="na-admin-error" role="alert">
                {error}
              </span>
            )}
            <button
              className="na-admin-button na-admin-button-secondary"
              type="button"
              onClick={() => setPreviewOpen(true)}
            >
              <Eye size={16} aria-hidden="true" /> Live preview
            </button>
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
              {saving ? 'Saving' : 'Save owner profile'}
            </button>
          </div>
        </div>
      </form>
    </main>
  )
}
