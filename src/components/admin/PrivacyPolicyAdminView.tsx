'use client'

import { useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  LoaderCircle,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react'
import {
  defaultPrivacyPolicy,
  type PrivacyPolicyData,
  type PrivacyPolicySection,
} from '@/data/privacyPolicy'

type ToastState = {
  id: number
  kind: 'success' | 'error'
  text: string
} | null

function slugifyId(text: string, fallback: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 60) || fallback
  )
}

export default function PrivacyPolicyAdminView({
  initialPolicy = defaultPrivacyPolicy,
}: {
  initialPolicy?: PrivacyPolicyData
}) {
  const [policy, setPolicy] = useState<PrivacyPolicyData>(initialPolicy)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<ToastState>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastSeqRef = useRef(0)
  const secSeqRef = useRef(0)

  function showToast(text: string, kind: 'success' | 'error' = 'success') {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastSeqRef.current += 1
    const id = toastSeqRef.current
    setToast({ id, kind, text })
    toastTimerRef.current = setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, 4000)
  }

  function addSection() {
    secSeqRef.current += 1
    const newSec: PrivacyPolicySection = {
      id: `section-new-${Date.now()}-${secSeqRef.current}`,
      title: '',
      paragraphs: [''],
      bullets: [],
    }
    setPolicy((prev) => ({
      ...prev,
      sections: [...prev.sections, newSec],
    }))
  }

  function updateSection(
    index: number,
    patch: Partial<PrivacyPolicySection>,
  ) {
    setPolicy((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, idx) =>
        idx === index ? { ...sec, ...patch } : sec,
      ),
    }))
  }

  function removeSection(index: number) {
    setPolicy((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, idx) => idx !== index),
    }))
  }

  function moveSection(index: number, direction: -1 | 1) {
    setPolicy((prev) => {
      const target = index + direction
      if (target < 0 || target >= prev.sections.length) return prev
      const sections = [...prev.sections]
      ;[sections[index], sections[target]] = [sections[target], sections[index]]
      return { ...prev, sections }
    })
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const cleanedSections = policy.sections
      .map((sec, idx) => ({
        id: sec.id?.trim().startsWith('section-new-')
          ? slugifyId(sec.title, `section-${idx + 1}`)
          : sec.id?.trim() || slugifyId(sec.title, `section-${idx + 1}`),
        title: sec.title.trim(),
        paragraphs: sec.paragraphs.map((p) => p.trim()).filter(Boolean),
        bullets: sec.bullets.map((b) => b.trim()).filter(Boolean),
      }))
      .filter((sec) => sec.title)

    if (cleanedSections.length === 0) {
      showToast('Please keep at least one Privacy Policy section.', 'error')
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/admin/privacy-policy', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lastUpdated: policy.lastUpdated.trim(),
          intro: policy.intro.trim(),
          sections: cleanedSections,
        }),
      })
      const result = (await response.json().catch(() => null)) as {
        policy?: PrivacyPolicyData
        error?: string
        message?: string
      } | null

      if (!response.ok) {
        throw new Error(result?.error || 'Could not save Privacy Policy.')
      }

      if (result?.policy) {
        setPolicy(result.policy)
      }
      showToast(
        result?.message || 'Privacy Policy saved successfully.',
        'success',
      )
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not save Privacy Policy.',
        'error',
      )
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
          <p className="na-admin-eyebrow">LEGAL PAGES</p>
          <h1>Privacy Policy</h1>
          <p className="na-admin-subtitle">
            Edit the Privacy Policy displayed on /privacy-policy. Contact info syncs automatically from your Contact Details.
          </p>
        </div>
        <div className="na-admin-service-header-actions">
          <a
            className="na-admin-button na-admin-button-secondary"
            href="/privacy-policy"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={15} aria-hidden="true" /> View Privacy Policy
          </a>
          <button
            type="button"
            className="na-admin-button na-admin-button-primary"
            onClick={addSection}
          >
            <Plus size={16} aria-hidden="true" /> Add Section
          </button>
        </div>
      </header>

      <form className="na-admin-form na-admin-service-form" onSubmit={handleSave}>
        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={16} aria-hidden="true" /> Policy Header
              </h2>
              <p>Date shown at the top and opening statement.</p>
            </div>
          </div>

          <div className="na-admin-editor-grid">
            <label className="na-admin-field">
              <span>Last Updated Date</span>
              <input
                type="text"
                placeholder="e.g. December 23, 2026"
                value={policy.lastUpdated}
                onChange={(e) =>
                  setPolicy((prev) => ({ ...prev, lastUpdated: e.target.value }))
                }
              />
            </label>

            <label className="na-admin-field na-admin-field-wide">
              <span>Introduction</span>
              <textarea
                rows={3}
                value={policy.intro}
                onChange={(e) =>
                  setPolicy((prev) => ({ ...prev, intro: e.target.value }))
                }
              />
            </label>
          </div>
        </section>

        {policy.sections.map((sec, idx) => (
          <section className="na-admin-editor-section" key={sec.id || idx}>
            <div
              className="na-admin-form-heading"
              style={{ alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
            >
              <h2>Section #{idx + 1}</h2>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="na-admin-button na-admin-button-secondary"
                  aria-label="Move section up"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  style={{ padding: '6px 10px' }}
                >
                  <ArrowUp size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="na-admin-button na-admin-button-secondary"
                  aria-label="Move section down"
                  disabled={idx === policy.sections.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  style={{ padding: '6px 10px' }}
                >
                  <ArrowDown size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="na-admin-button na-admin-button-secondary"
                  aria-label="Delete section"
                  onClick={() => removeSection(idx)}
                  style={{ padding: '6px 10px', color: '#dc2626' }}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="na-admin-editor-grid">
              <label className="na-admin-field na-admin-field-wide">
                <span>Section Title *</span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Information We Collect"
                  value={sec.title}
                  onChange={(e) =>
                    updateSection(idx, { title: e.target.value })
                  }
                />
              </label>

              <label className="na-admin-field na-admin-field-wide">
                <span>Paragraphs (one per blank-line separated block)</span>
                <textarea
                  rows={3}
                  placeholder="Enter paragraph text..."
                  value={sec.paragraphs.join('\n\n')}
                  onChange={(e) =>
                    updateSection(idx, {
                      paragraphs: e.target.value.split(/\n{2,}/),
                    })
                  }
                />
              </label>

              <label className="na-admin-field na-admin-field-wide">
                <span>Bullet Points (one per line)</span>
                <textarea
                  rows={4}
                  placeholder="Each line becomes a bullet point..."
                  value={sec.bullets.join('\n')}
                  onChange={(e) =>
                    updateSection(idx, {
                      bullets: e.target.value.split('\n'),
                    })
                  }
                />
              </label>
            </div>
          </section>
        ))}

        <div className="na-admin-form-actions">
          <button
            className="na-admin-button na-admin-button-secondary"
            type="button"
            onClick={addSection}
          >
            <Plus size={16} aria-hidden="true" /> Add Section
          </button>
          <button
            className="na-admin-button na-admin-button-primary"
            type="submit"
            disabled={saving}
          >
            {saving ? (
              <>
                <LoaderCircle size={16} className="na-admin-spin" aria-hidden="true" />
                Saving...
              </>
            ) : (
              <>
                <Save size={16} aria-hidden="true" />
                Save Privacy Policy
              </>
            )}
          </button>
        </div>
      </form>
    </main>
  )
}
