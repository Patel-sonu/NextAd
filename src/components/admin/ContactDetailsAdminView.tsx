'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import {
  AlertTriangle,
  Check,
  ExternalLink,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  Share2,
  Trash2,
  X,
} from 'lucide-react'
import {
  DEFAULT_CONTACT_FORM_SETTINGS,
  type ContactFormSettings,
  type SocialLinkItem,
} from '@/data/contactForm'

type ToastState = {
  id: number
  kind: 'success' | 'error'
  text: string
} | null

export default function ContactDetailsAdminView({
  initialSettings = DEFAULT_CONTACT_FORM_SETTINGS,
}: {
  initialSettings?: ContactFormSettings
}) {
  const [settings, setSettings] = useState<ContactFormSettings>(initialSettings)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [toast, setToast] = useState<ToastState>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastSeqRef = useRef(0)
  const socialSeqRef = useRef(0)

  function showToast(text: string, kind: 'success' | 'error' = 'success') {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastSeqRef.current += 1
    const id = toastSeqRef.current
    setToast({ id, kind, text })
    toastTimerRef.current = setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, 4000)
  }

  function update<K extends keyof ContactFormSettings>(
    key: K,
    value: ContactFormSettings[K],
  ) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  function addSocialLink() {
    socialSeqRef.current += 1
    const newItem: SocialLinkItem = {
      id: `social-new-${socialSeqRef.current}`,
      label: '',
      url: '',
    }
    setSettings((prev) => ({
      ...prev,
      socialLinks: [...prev.socialLinks, newItem],
    }))
  }

  function updateSocialLink(
    id: string,
    field: 'label' | 'url',
    value: string,
  ) {
    setSettings((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    }))
  }

  function removeSocialLink(id: string) {
    setSettings((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((item) => item.id !== id),
    }))
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch('/api/admin/contact-form', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactPhone: settings.contactPhone,
          whatsappNumber: settings.whatsappNumber,
          founderWhatsappNumber: settings.founderWhatsappNumber,
          contactEmail: settings.contactEmail,
          addressDisplay: settings.addressDisplay,
          mapsUrl: settings.mapsUrl,
          openingHours: settings.openingHours,
          linkedinUrl: settings.linkedinUrl,
          instagramUrl: settings.instagramUrl,
          facebookUrl: settings.facebookUrl,
          socialLinks: settings.socialLinks.map((item) => ({
            id: item.id,
            label: item.label.trim(),
            url: item.url.trim(),
          })),
        }),
      })

      const data = (await response.json().catch(() => null)) as {
        settings?: ContactFormSettings
        error?: string
        message?: string
      } | null

      if (!response.ok || !data?.settings) {
        throw new Error(data?.error ?? 'Could not save contact details.')
      }

      setSettings(data.settings)
      const okMsg = 'Contact details saved and synced across the website.'
      setMessage(okMsg)
      showToast(okMsg)
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : 'Could not save contact details.'
      setError(errMsg)
      showToast(errMsg, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="na-admin-page">
      {toast && (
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
      )}

      <header className="na-admin-page-header">
        <div>
          <p className="na-admin-eyebrow">SITE-WIDE SETTINGS</p>
          <h1>Contact Details</h1>
          <p className="na-admin-subtitle">
            Manage phone numbers, WhatsApp, email, office address, hours, and social links in one place. Updates reflect automatically on Header, Footer, Contact page, FAQ, and floating WhatsApp button.
          </p>
        </div>
        <div className="na-admin-service-header-actions">
          <a
            className="na-admin-button na-admin-button-secondary"
            href="/contact-us"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={15} aria-hidden="true" /> View Contact Page
          </a>
        </div>
      </header>

      <form className="na-admin-form na-admin-service-form" onSubmit={handleSave}>
        {/* Phone & WhatsApp */}
        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone size={16} aria-hidden="true" /> Phone &amp; WhatsApp Numbers
              </h2>
              <p>
                Keep website/inquiry phone and founder WhatsApp separate. For WhatsApp, include country code without spaces or &ldquo;+&rdquo; (e.g. 910000000000).
              </p>
            </div>
          </div>

          <div className="na-admin-editor-grid">
            <label className="na-admin-field">
              <span>Website Call Phone Number</span>
              <input
                type="tel"
                placeholder="e.g. +91 00000 00000"
                value={settings.contactPhone}
                onChange={(e) => update('contactPhone', e.target.value)}
              />
              <small>Shown on Contact page &amp; Footer as a clickable call link.</small>
            </label>

            <label className="na-admin-field">
              <span>Website / Inquiry WhatsApp Number</span>
              <input
                type="tel"
                inputMode="numeric"
                placeholder="e.g. 910000000000"
                value={settings.whatsappNumber}
                onChange={(e) => update('whatsappNumber', e.target.value)}
              />
              <small>Used by Header, floating WhatsApp button, Contact card, and FAQ.</small>
            </label>

            <label className="na-admin-field na-admin-field-wide">
              <span>Founder Direct WhatsApp Number (optional)</span>
              <input
                type="tel"
                inputMode="numeric"
                placeholder="e.g. 910000000000"
                value={settings.founderWhatsappNumber}
                onChange={(e) => update('founderWhatsappNumber', e.target.value)}
              />
              <small>
                Separate backup number for reference. Public founder contact buttons are configured in{' '}
                <Link href="/admin/owner" style={{ color: '#f3292c', fontWeight: 600 }}>
                  Owner Profile
                </Link>
                .
              </small>
            </label>
          </div>
        </section>

        {/* Email & Address */}
        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Mail size={16} aria-hidden="true" /> Email &amp; Office Address
              </h2>
              <p>Displayed on Contact section, Contact page, and Footer across all pages.</p>
            </div>
          </div>

          <div className="na-admin-editor-grid">
            <label className="na-admin-field">
              <span>Contact Email Address</span>
              <input
                type="email"
                placeholder="Enter contact email address"
                value={settings.contactEmail}
                onChange={(e) => update('contactEmail', e.target.value)}
              />
              <small>Clickable mailto link across Footer and Contact page.</small>
            </label>

            <label className="na-admin-field">
              <span>Opening Hours (optional)</span>
              <input
                placeholder="e.g. Working days & hours"
                value={settings.openingHours}
                onChange={(e) => update('openingHours', e.target.value)}
              />
              <small>Leave blank to hide the Hours row on Contact page.</small>
            </label>

            <label className="na-admin-field na-admin-field-wide">
              <span>Office Address</span>
              <input
                placeholder="Enter full office address"
                value={settings.addressDisplay}
                onChange={(e) => update('addressDisplay', e.target.value)}
              />
              <small>Shown in Footer and Location card on Contact page.</small>
            </label>

            <label className="na-admin-field na-admin-field-wide">
              <span>
                <MapPin size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: '-2px' }} aria-hidden="true" />
                Google Maps Link (optional)
              </span>
              <input
                type="url"
                placeholder="Paste Google Maps link (optional)"
                value={settings.mapsUrl}
                onChange={(e) => update('mapsUrl', e.target.value)}
              />
              <small>Leave blank to auto-generate a Google Maps search link from Office Address.</small>
            </label>
          </div>
        </section>

        {/* Social Media Links */}
        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Share2 size={16} aria-hidden="true" /> Social Media Links (optional)
              </h2>
              <p>Empty links automatically stay hidden in the Footer. Add extra platforms using + New.</p>
            </div>
            <button
              type="button"
              className="na-admin-button na-admin-button-secondary"
              onClick={addSocialLink}
            >
              <Plus size={15} aria-hidden="true" /> New
            </button>
          </div>

          <div className="na-admin-editor-grid">
            <label className="na-admin-field">
              <span>LinkedIn URL</span>
              <input
                type="url"
                placeholder="https://linkedin.com/company/..."
                value={settings.linkedinUrl}
                onChange={(e) => update('linkedinUrl', e.target.value)}
              />
            </label>

            <label className="na-admin-field">
              <span>Instagram URL</span>
              <input
                type="url"
                placeholder="https://instagram.com/..."
                value={settings.instagramUrl}
                onChange={(e) => update('instagramUrl', e.target.value)}
              />
            </label>

            <label className="na-admin-field na-admin-field-wide">
              <span>Facebook URL</span>
              <input
                type="url"
                placeholder="https://facebook.com/..."
                value={settings.facebookUrl}
                onChange={(e) => update('facebookUrl', e.target.value)}
              />
            </label>
          </div>

          {settings.socialLinks.length > 0 ? (
            <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', opacity: 0.65, margin: 0 }}>
                Custom Social Media Platforms
              </p>
              {settings.socialLinks.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: 12,
                    alignItems: 'end',
                    padding: 12,
                    borderRadius: 12,
                    border: '1px solid rgba(15, 23, 42, 0.1)',
                    background: 'rgba(248, 250, 252, 0.8)',
                  }}
                >
                  <label className="na-admin-field" style={{ margin: 0 }}>
                    <span>Label #{idx + 1}</span>
                    <input
                      type="text"
                      placeholder="e.g. YouTube, X, Telegram"
                      value={item.label}
                      onChange={(e) => updateSocialLink(item.id, 'label', e.target.value)}
                    />
                  </label>

                  <label className="na-admin-field" style={{ margin: 0 }}>
                    <span>Profile Link (URL)</span>
                    <input
                      type="url"
                      placeholder="https://example.com/@channel"
                      value={item.url}
                      onChange={(e) => updateSocialLink(item.id, 'url', e.target.value)}
                    />
                  </label>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="na-admin-button na-admin-button-danger-outline"
                      onClick={() => removeSocialLink(item.id)}
                      aria-label={`Remove ${item.label || `social link ${idx + 1}`}`}
                    >
                      <Trash2 size={15} aria-hidden="true" /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="na-admin-empty-hint" style={{ marginTop: 14 }}>
              Want to add YouTube, X (Twitter), Threads, Pinterest, or Telegram? Click &ldquo;+ New&rdquo; above and enter the label and profile URL.
            </p>
          )}
        </section>

        <div className="na-admin-form-footer na-admin-service-form-footer">
          <span className="na-admin-empty-hint">
            Saves directly to database &amp; immediately updates the whole website.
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
              className="na-admin-button na-admin-button-primary"
              type="submit"
              disabled={saving}
            >
              {saving ? (
                <LoaderCircle className="na-admin-spinner" size={16} />
              ) : (
                <Save size={16} aria-hidden="true" />
              )}
              {saving ? 'Saving' : 'Save Contact Details'}
            </button>
          </div>
        </div>
      </form>
    </main>
  )
}
