'use client'

import { useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  HelpCircle,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import type { FaqCategory, FaqItem } from '@/data/faq'

const FAQ_CATEGORIES: FaqCategory[] = [
  'General',
  'SEO',
  'Google Ads',
  'Meta & Social',
  'Creative',
  'Process & Reporting',
]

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

export default function FaqAdminView({
  initialItems = [],
}: {
  initialItems?: FaqItem[]
}) {
  const [items, setItems] = useState<FaqItem[]>(initialItems)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<ToastState>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastSeqRef = useRef(0)
  const itemSeqRef = useRef(0)

  function showToast(text: string, kind: 'success' | 'error' = 'success') {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastSeqRef.current += 1
    const id = toastSeqRef.current
    setToast({ id, kind, text })
    toastTimerRef.current = setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, 4000)
  }

  function addFaq() {
    itemSeqRef.current += 1
    const newItem: FaqItem = {
      id: `faq-new-${Date.now()}-${itemSeqRef.current}`,
      category: 'General',
      question: '',
      answer: '',
      links: [],
    }
    setItems((prev) => [...prev, newItem])
  }

  function updateFaq<K extends keyof FaqItem>(
    index: number,
    key: K,
    value: FaqItem[K],
  ) {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)),
    )
  }

  function removeFaq(index: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== index))
  }

  function moveFaq(index: number, direction: -1 | 1) {
    setItems((prev) => {
      const target = index + direction
      if (target < 0 || target >= prev.length) return prev
      const next = [...prev]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  function addLink(faqIndex: number) {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === faqIndex
          ? { ...item, links: [...(item.links ?? []), { label: '', href: '' }] }
          : item,
      ),
    )
  }

  function updateLink(
    faqIndex: number,
    linkIndex: number,
    field: 'label' | 'href',
    value: string,
  ) {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== faqIndex) return item
        const links = (item.links ?? []).map((lnk, lIdx) =>
          lIdx === linkIndex ? { ...lnk, [field]: value } : lnk,
        )
        return { ...item, links }
      }),
    )
  }

  function removeLink(faqIndex: number, linkIndex: number) {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === faqIndex
          ? {
              ...item,
              links: (item.links ?? []).filter((_, lIdx) => lIdx !== linkIndex),
            }
          : item,
      ),
    )
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const payloadItems = items
      .map((item, idx) => ({
        id: item.id?.trim().startsWith('faq-new-')
          ? slugifyId(item.question, `faq-${idx + 1}`)
          : item.id?.trim() || slugifyId(item.question, `faq-${idx + 1}`),
        category: item.category,
        question: item.question.trim(),
        answer: item.answer.trim(),
        links: (item.links ?? [])
          .map((lnk) => ({ label: lnk.label.trim(), href: lnk.href.trim() }))
          .filter((lnk) => lnk.label && lnk.href),
      }))
      .filter((item) => item.question && item.answer)

    if (payloadItems.length === 0) {
      showToast('Please add at least one FAQ with a question and answer.', 'error')
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/admin/faq', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: payloadItems }),
      })
      const result = (await response.json().catch(() => null)) as {
        items?: FaqItem[]
        error?: string
        message?: string
      } | null

      if (!response.ok) {
        throw new Error(result?.error || 'Could not save FAQs.')
      }

      if (Array.isArray(result?.items)) {
        setItems(result.items)
      }
      showToast(result?.message || 'FAQs saved successfully.', 'success')
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not save FAQs.',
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
          <p className="na-admin-eyebrow">WEBSITE CONTENT</p>
          <h1>FAQ Manager</h1>
          <p className="na-admin-subtitle">
            Add, edit, reorder, or remove Frequently Asked Questions shown on the public /faq page.
          </p>
        </div>
        <div className="na-admin-service-header-actions">
          <a
            className="na-admin-button na-admin-button-secondary"
            href="/faq"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={15} aria-hidden="true" /> View FAQ Page
          </a>
          <button
            type="button"
            className="na-admin-button na-admin-button-primary"
            onClick={addFaq}
          >
            <Plus size={16} aria-hidden="true" /> Add FAQ
          </button>
        </div>
      </header>

      <form className="na-admin-form na-admin-service-form" onSubmit={handleSave}>
        {items.length === 0 ? (
          <section className="na-admin-editor-section">
            <p className="na-admin-subtitle">
              No FAQs yet. Click &ldquo;Add FAQ&rdquo; to create your first question.
            </p>
          </section>
        ) : (
          items.map((item, idx) => (
            <section className="na-admin-editor-section" key={item.id || idx}>
              <div
                className="na-admin-form-heading"
                style={{ alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <HelpCircle size={16} aria-hidden="true" />
                  <h2>FAQ #{idx + 1}</h2>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="na-admin-button na-admin-button-secondary"
                    aria-label="Move FAQ up"
                    disabled={idx === 0}
                    onClick={() => moveFaq(idx, -1)}
                    style={{ padding: '6px 10px' }}
                  >
                    <ArrowUp size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="na-admin-button na-admin-button-secondary"
                    aria-label="Move FAQ down"
                    disabled={idx === items.length - 1}
                    onClick={() => moveFaq(idx, 1)}
                    style={{ padding: '6px 10px' }}
                  >
                    <ArrowDown size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="na-admin-button na-admin-button-secondary"
                    aria-label="Delete FAQ"
                    onClick={() => removeFaq(idx)}
                    style={{ padding: '6px 10px', color: '#dc2626' }}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="na-admin-editor-grid">
                <label className="na-admin-field">
                  <span>Category</span>
                  <select
                    value={item.category}
                    onChange={(e) =>
                      updateFaq(idx, 'category', e.target.value as FaqCategory)
                    }
                  >
                    {FAQ_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="na-admin-field na-admin-field-wide">
                  <span>Question *</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. How does NextAd measure campaign performance?"
                    value={item.question}
                    onChange={(e) => updateFaq(idx, 'question', e.target.value)}
                  />
                </label>

                <label className="na-admin-field na-admin-field-wide">
                  <span>Answer *</span>
                  <textarea
                    required
                    rows={3}
                    placeholder="Write a clear, helpful answer..."
                    value={item.answer}
                    onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
                  />
                </label>

                <div className="na-admin-field na-admin-field-wide">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                    }}
                  >
                    <span>Related Links (optional)</span>
                    <button
                      type="button"
                      className="na-admin-button na-admin-button-secondary"
                      onClick={() => addLink(idx)}
                      style={{ padding: '4px 10px', fontSize: 12 }}
                    >
                      <Plus size={13} aria-hidden="true" /> Add Link
                    </button>
                  </div>
                  {(item.links ?? []).length > 0 && (
                    <div style={{ display: 'grid', gap: 8 }}>
                      {(item.links ?? []).map((lnk, lIdx) => (
                        <div
                          key={lIdx}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr auto',
                            gap: 8,
                            alignItems: 'center',
                          }}
                        >
                          <input
                            type="text"
                            placeholder="Label (e.g. View Services)"
                            value={lnk.label}
                            onChange={(e) =>
                              updateLink(idx, lIdx, 'label', e.target.value)
                            }
                          />
                          <input
                            type="text"
                            placeholder="Path or URL (e.g. /services)"
                            value={lnk.href}
                            onChange={(e) =>
                              updateLink(idx, lIdx, 'href', e.target.value)
                            }
                          />
                          <button
                            type="button"
                            className="na-admin-button na-admin-button-secondary"
                            aria-label="Remove link"
                            onClick={() => removeLink(idx, lIdx)}
                            style={{ padding: '8px 10px', color: '#dc2626' }}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          ))
        )}

        <div className="na-admin-form-actions">
          <button
            className="na-admin-button na-admin-button-secondary"
            type="button"
            onClick={addFaq}
          >
            <Plus size={16} aria-hidden="true" /> Add another FAQ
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
                Save FAQs
              </>
            )}
          </button>
        </div>
      </form>
    </main>
  )
}
