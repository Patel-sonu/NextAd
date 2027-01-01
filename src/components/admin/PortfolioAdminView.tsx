'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  ImagePlus,
  LoaderCircle,
  PencilLine,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import CMSPortfolioPage, {
  type PortfolioPreviewField,
} from '@/components/sections/CMSPortfolioPage'
import { isDisplayableImage, makeBlogSlug, todayIsoDate } from '@/data/cmsBlog'
import {
  parseCMSPortfolioItem,
  sortPortfolioByLatest,
  toCMSPortfolioInput,
  toFrontendPortfolioItem,
  type CMSPortfolioInput,
  type CMSPortfolioItem,
  type PortfolioStatsResponse,
} from '@/data/cmsPortfolio'
import {
  defaultPortfolioItems,
  type PortfolioResultMetric,
  type PortfolioSection,
} from '@/data/portfolio'
import { uploadImageToMedia } from './imageUpload'

type PortfolioTab = 'published' | 'unpublished' | 'deleted'

const ADMIN_PORTFOLIO_PER_PAGE = 10

type ConfirmDialogState =
  | { kind: 'delete-item'; item: CMSPortfolioItem }
  | { kind: 'permanent-delete-item'; item: CMSPortfolioItem }
  | { kind: 'revert-item'; item: CMSPortfolioItem }
  | null

type ToastState = {
  id: number
  kind: 'success' | 'error'
  text: string
} | null

function createEmptyPortfolio(): CMSPortfolioInput {
  return {
    title: '',
    slug: '',
    client: '',
    category: 'Lead Generation',
    industry: 'Healthcare',
    metricLabel: 'Primary Outcome',
    metricValue: '',
    summary: '',
    image: '/images/blog-strategy.webp',
    gallery: [],
    challenge: '',
    solution: '',
    deliverables: [''],
    results: [{ label: '', value: '' }],
    sections: [{ heading: '', paragraphs: [''], bullets: [] }],
    testimonialQuote: '',
    testimonialAuthor: '',
    liveUrl: '',
    completedDate: todayIsoDate(),
    featured: false,
    published: true,
    status: 'published',
    deleted: false,
    deletedAt: '',
    publishedAt: '',
  }
}

function cloneToDraft(item: CMSPortfolioItem): CMSPortfolioInput {
  return {
    ...item,
    gallery: [...item.gallery],
    deliverables: item.deliverables.length ? [...item.deliverables] : [''],
    results: item.results.length
      ? item.results.map((r) => ({ ...r }))
      : [{ label: '', value: '' }],
    sections: item.sections.map((s) => ({
      heading: s.heading,
      paragraphs: [...s.paragraphs],
      bullets: [...s.bullets],
    })),
  }
}

export default function PortfolioAdminView({
  initialItems = [],
  initialStats,
}: {
  initialItems?: CMSPortfolioItem[]
  initialStats?: PortfolioStatsResponse
}) {
  const [items, setItems] = useState<CMSPortfolioItem[]>(initialItems)
  const [stats, setStats] = useState<PortfolioStatsResponse>(
    initialStats ?? {
      today: { date: todayIsoDate(), published: 0, unpublished: 0 },
      allTime: { total: 0, active: 0, published: 0, unpublished: 0, deleted: 0 },
    },
  )
  const [activeTab, setActiveTab] = useState<PortfolioTab>('published')
  const [currentPage, setCurrentPage] = useState(1)
  const [draft, setDraft] = useState<CMSPortfolioInput>(() => createEmptyPortfolio())
  const [selectedId, setSelectedId] = useState<string | number | null>(null)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(initialItems.length === 0)
  const [saving, setSaving] = useState(false)
  const [actionBusy, setActionBusy] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadingGallery, setUploadingGallery] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>(null)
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

  async function refreshStats() {
    try {
      const response = await fetch('/api/portfolio-items/stats', {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      if (!response.ok) return
      const next = (await response.json()) as PortfolioStatsResponse
      setStats(next)
    } catch {
      // Ignore transient stats refresh failure.
    }
  }

  async function loadItems() {
    setLoading(true)
    setError('')
    try {
      const [itemsRes, statsRes] = await Promise.all([
        fetch('/api/portfolio?depth=0&limit=200&sort=-completedDate', {
          credentials: 'same-origin',
          cache: 'no-store',
        }),
        fetch('/api/portfolio-items/stats', {
          credentials: 'same-origin',
          cache: 'no-store',
        }),
      ])
      if (!itemsRes.ok) throw new Error('Could not load portfolio items.')
      const result = (await itemsRes.json()) as { docs?: Record<string, unknown>[] }
      setItems(sortPortfolioByLatest((result.docs ?? []).map(parseCMSPortfolioItem)))
      if (statsRes.ok) {
        const statsData = (await statsRes.json()) as PortfolioStatsResponse
        setStats(statsData)
      }
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'Could not load portfolio items.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialItems.length > 0) return
    const controller = new AbortController()
    void Promise.all([
      fetch('/api/portfolio?depth=0&limit=200&sort=-completedDate', {
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      }),
      fetch('/api/portfolio-items/stats', {
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      }),
    ])
      .then(async ([itemsRes, statsRes]) => {
        if (!itemsRes.ok) throw new Error('Could not load portfolio items.')
        const result = (await itemsRes.json()) as { docs?: Record<string, unknown>[] }
        if (!controller.signal.aborted) {
          setItems(sortPortfolioByLatest((result.docs ?? []).map(parseCMSPortfolioItem)))
        }
        if (statsRes.ok && !controller.signal.aborted) {
          const statsData = (await statsRes.json()) as PortfolioStatsResponse
          setStats(statsData)
        }
      })
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error ? loadError.message : 'Could not load portfolio items.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [initialItems.length])

  const publishedItems = useMemo(
    () => sortPortfolioByLatest(items.filter((i) => !i.deleted && i.status === 'published')),
    [items],
  )
  const unpublishedItems = useMemo(
    () => sortPortfolioByLatest(items.filter((i) => !i.deleted && i.status !== 'published')),
    [items],
  )
  const deletedItems = useMemo(
    () => sortPortfolioByLatest(items.filter((i) => i.deleted || i.status === 'deleted')),
    [items],
  )

  const currentEditingItem = useMemo(
    () => (selectedId !== null ? items.find((i) => i.id === selectedId) ?? null : null),
    [items, selectedId],
  )

  function startCreate() {
    setEditing(true)
    setSelectedId(null)
    setDraft(createEmptyPortfolio())
    setMessage('')
    setError('')
  }

  function startEdit(item: CMSPortfolioItem) {
    setEditing(true)
    setSelectedId(item.id)
    setDraft(cloneToDraft(item))
    setMessage('')
    setError('')
  }

  function backToList() {
    setPreviewOpen(false)
    setEditing(false)
    setSelectedId(null)
    setDraft(createEmptyPortfolio())
    setMessage('')
    setError('')
  }

  function update<K extends keyof CMSPortfolioInput>(
    key: K,
    value: CMSPortfolioInput[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function updateResult(index: number, patch: Partial<PortfolioResultMetric>) {
    update(
      'results',
      draft.results.map((r, idx) => (idx === index ? { ...r, ...patch } : r)),
    )
  }

  function updateSection(index: number, patch: Partial<PortfolioSection>) {
    update(
      'sections',
      draft.sections.map((s, idx) => (idx === index ? { ...s, ...patch } : s)),
    )
  }

  function updatePreviewText(
    field: PortfolioPreviewField,
    value: string,
    index?: number,
    nestedIndex?: number,
  ) {
    if (field === 'title') {
      setDraft((current) => ({
        ...current,
        title: value,
        slug: selectedId === null ? makeBlogSlug(value) : current.slug,
      }))
    } else if (
      field === 'client' ||
      field === 'category' ||
      field === 'industry' ||
      field === 'metricLabel' ||
      field === 'metricValue' ||
      field === 'summary' ||
      field === 'challenge' ||
      field === 'solution' ||
      field === 'testimonialQuote' ||
      field === 'testimonialAuthor'
    ) {
      update(field, value)
    } else if (field === 'deliverable' && index !== undefined) {
      update(
        'deliverables',
        draft.deliverables.map((d, idx) => (idx === index ? value : d)),
      )
    } else if (field === 'resultLabel' && index !== undefined) {
      updateResult(index, { label: value })
    } else if (field === 'resultValue' && index !== undefined) {
      updateResult(index, { value })
    } else if (field === 'sectionHeading' && index !== undefined) {
      updateSection(index, { heading: value })
    } else if (
      field === 'sectionParagraph' &&
      index !== undefined &&
      nestedIndex !== undefined
    ) {
      const target = draft.sections[index]
      if (!target) return
      updateSection(index, {
        paragraphs: target.paragraphs.map((p, idx) => (idx === nestedIndex ? value : p)),
      })
    } else if (
      field === 'sectionBullet' &&
      index !== undefined &&
      nestedIndex !== undefined
    ) {
      const target = draft.sections[index]
      if (!target) return
      updateSection(index, {
        bullets: target.bullets.map((b, idx) => (idx === nestedIndex ? value : b)),
      })
    }
  }

  async function handleCoverImagePick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploadingImage(true)
    setError('')
    try {
      const url = await uploadImageToMedia(file, draft.title || 'Portfolio cover', {
        normalizeSize: true,
      })
      update('image', url)
      showToast('Cover photo normalized (1200×750 WebP) & uploaded.')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not upload photo.'
      setError(msg)
      showToast(msg, 'error')
    } finally {
      setUploadingImage(false)
    }
  }

  async function handleGalleryPick(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!files.length) return
    setUploadingGallery(true)
    setError('')
    try {
      const uploaded: string[] = []
      for (const file of files) {
        const url = await uploadImageToMedia(file, draft.title || 'Portfolio gallery', {
          normalizeSize: true,
        })
        uploaded.push(url)
      }
      update('gallery', [...draft.gallery, ...uploaded])
      showToast(`${uploaded.length} gallery image(s) normalized to WebP & uploaded.`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not upload gallery photo.'
      setError(msg)
      showToast(msg, 'error')
    } finally {
      setUploadingGallery(false)
    }
  }

  async function saveItem(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    const slug = makeBlogSlug(draft.slug || draft.title)
    if (!draft.title.trim() || !slug) {
      setError('Enter a project title before saving.')
      return
    }

    setSaving(true)
    setMessage('')
    setError('')

    const nextPublishedAt =
      draft.published && !draft.publishedAt ? new Date().toISOString() : draft.publishedAt

    const body: CMSPortfolioInput = {
      ...draft,
      title: draft.title.trim(),
      slug,
      client: draft.client.trim(),
      category: draft.category.trim() || 'Digital Marketing',
      industry: draft.industry.trim() || 'Business Growth',
      metricLabel: draft.metricLabel.trim() || 'Key Outcome',
      metricValue: draft.metricValue.trim(),
      summary: draft.summary.trim(),
      image: draft.image.trim() || '/images/blog-strategy.webp',
      gallery: draft.gallery.filter(Boolean),
      challenge: draft.challenge.trim(),
      solution: draft.solution.trim(),
      deliverables: draft.deliverables.map((d) => d.trim()).filter(Boolean),
      results: draft.results
        .map((r) => ({ label: r.label.trim(), value: r.value.trim() }))
        .filter((r) => r.label || r.value),
      sections: draft.sections
        .map((s) => ({
          heading: s.heading.trim(),
          paragraphs: s.paragraphs.map((p) => p.trim()).filter(Boolean),
          bullets: s.bullets.map((b) => b.trim()).filter(Boolean),
        }))
        .filter((s) => s.heading || s.paragraphs.length > 0 || s.bullets.length > 0),
      testimonialQuote: draft.testimonialQuote.trim(),
      testimonialAuthor: draft.testimonialAuthor.trim(),
      liveUrl: draft.liveUrl.trim(),
      completedDate: draft.completedDate || todayIsoDate(),
      published: draft.published,
      status: draft.published ? 'published' : 'unpublished',
      deleted: false,
      deletedAt: '',
      publishedAt: nextPublishedAt,
    }

    try {
      const response = await fetch(
        selectedId === null ? '/api/portfolio' : `/api/portfolio/${selectedId}`,
        {
          method: selectedId === null ? 'POST' : 'PATCH',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
      )

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as {
          errors?: { message?: string }[]
        } | null
        throw new Error(
          result?.errors?.[0]?.message ?? 'Could not save this portfolio project.',
        )
      }

      const raw = (await response.json()) as {
        doc?: Record<string, unknown>
      } & Record<string, unknown>
      const saved = parseCMSPortfolioItem(raw.doc ?? raw)
      setEditing(true)
      setSelectedId(saved.id)
      setDraft(cloneToDraft(saved))
      setItems((current) =>
        sortPortfolioByLatest([
          ...current.filter((entry) => entry.id !== saved.id),
          saved,
        ]),
      )
      setActiveTab(saved.published ? 'published' : 'unpublished')
      setCurrentPage(1)
      const toastMsg = saved.published
        ? 'Portfolio project saved and published.'
        : 'Project saved to Unpublished Portfolio.'
      setMessage(toastMsg)
      showToast(toastMsg)
      void refreshStats()
    } catch (saveError) {
      const errMsg =
        saveError instanceof Error
          ? saveError.message
          : 'Could not save this portfolio project.'
      setError(errMsg)
      showToast(errMsg, 'error')
    } finally {
      setSaving(false)
    }
  }

  async function executeSoftDelete(item: CMSPortfolioItem) {
    setActionBusy(true)
    try {
      const response = await fetch(`/api/admin/portfolio/${item.id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      })
      const data = (await response.json().catch(() => null)) as {
        doc?: Record<string, unknown>
        error?: string
        message?: string
      } | null
      if (!response.ok) {
        throw new Error(data?.error ?? 'Could not delete this project.')
      }
      const updated = data?.doc
        ? parseCMSPortfolioItem(data.doc)
        : { ...item, deleted: true, status: 'deleted' as const, published: false }

      setItems((current) =>
        current.map((entry) => (entry.id === item.id ? updated : entry)),
      )
      if (selectedId === item.id) {
        backToList()
      }
      setActiveTab('deleted')
      setCurrentPage(1)
      showToast(data?.message ?? 'Project moved to Deleted Portfolio.')
      void refreshStats()
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not delete this project.',
        'error',
      )
    } finally {
      setActionBusy(false)
      setConfirmDialog(null)
    }
  }

  async function executePermanentDelete(item: CMSPortfolioItem) {
    setActionBusy(true)
    try {
      const response = await fetch(
        `/api/admin/portfolio/${item.id}?permanent=true`,
        {
          method: 'DELETE',
          credentials: 'same-origin',
        },
      )
      const data = (await response.json().catch(() => null)) as {
        error?: string
        message?: string
      } | null
      if (!response.ok) {
        throw new Error(
          data?.error ?? 'Could not permanently delete this project.',
        )
      }
      setItems((current) => current.filter((entry) => entry.id !== item.id))
      if (selectedId === item.id) {
        backToList()
      }
      showToast(data?.message ?? 'Project permanently deleted from database.')
      void refreshStats()
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Could not permanently delete this project.',
        'error',
      )
    } finally {
      setActionBusy(false)
      setConfirmDialog(null)
    }
  }

  async function executeRevert(item: CMSPortfolioItem) {
    setActionBusy(true)
    try {
      const response = await fetch(`/api/admin/portfolio/${item.id}/revert`, {
        method: 'POST',
        credentials: 'same-origin',
      })
      const data = (await response.json().catch(() => null)) as {
        doc?: Record<string, unknown>
        error?: string
        message?: string
      } | null
      if (!response.ok) {
        throw new Error(data?.error ?? 'Could not revoke this project.')
      }
      const updated = data?.doc
        ? parseCMSPortfolioItem(data.doc)
        : {
            ...item,
            deleted: false,
            status: 'unpublished' as const,
            published: false,
            deletedAt: '',
          }

      setItems((current) =>
        current.map((entry) => (entry.id === item.id ? updated : entry)),
      )
      setActiveTab('unpublished')
      setCurrentPage(1)
      showToast(data?.message ?? 'Project revoked to Unpublished Portfolio.')
      void refreshStats()
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not revoke this project.',
        'error',
      )
    } finally {
      setActionBusy(false)
      setConfirmDialog(null)
    }
  }

  async function importDefaultPortfolio() {
    setSaving(true)
    try {
      const existingSlugs = new Set(items.map((item) => item.slug))
      for (const item of defaultPortfolioItems) {
        if (existingSlugs.has(item.slug)) continue
        const body = toCMSPortfolioInput(item)
        const response = await fetch('/api/portfolio', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        if (!response.ok) {
          const result = (await response.json().catch(() => null)) as {
            errors?: { message?: string }[]
          } | null
          throw new Error(result?.errors?.[0]?.message ?? `Could not import ${item.title}.`)
        }
        existingSlugs.add(item.slug)
      }
      await loadItems()
      showToast('Default portfolio projects imported.')
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not import portfolio projects.',
        'error',
      )
    } finally {
      setSaving(false)
    }
  }

  const missingDefaults = defaultPortfolioItems.some(
    (item) => !items.some((saved) => saved.slug === item.slug),
  )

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

  const confirmModal = confirmDialog ? (
    <div
      className="na-admin-preview-backdrop"
      onClick={() => !actionBusy && setConfirmDialog(null)}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="na-pf-confirm-title"
        className="na-admin-confirm-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="na-admin-confirm-icon">
          <AlertTriangle size={22} aria-hidden="true" />
        </div>
        {confirmDialog.kind === 'delete-item' && (
          <>
            <h2 id="na-pf-confirm-title">Want to delete this portfolio project?</h2>
            <p>
              &ldquo;{confirmDialog.item.title}&rdquo; will be moved to{' '}
              <strong>Deleted Portfolio</strong> (not permanently deleted).
            </p>
            <div className="na-admin-confirm-modal-actions">
              <button
                type="button"
                className="na-admin-button na-admin-button-secondary"
                onClick={() => setConfirmDialog(null)}
                disabled={actionBusy}
              >
                Cancel
              </button>
              <button
                type="button"
                className="na-admin-button na-admin-button-primary"
                onClick={() => void executeSoftDelete(confirmDialog.item)}
                disabled={actionBusy}
              >
                {actionBusy ? (
                  <LoaderCircle className="na-admin-spinner" size={15} />
                ) : (
                  <Trash2 size={15} />
                )}
                {actionBusy ? 'Deleting...' : 'OK, Delete'}
              </button>
            </div>
          </>
        )}

        {confirmDialog.kind === 'permanent-delete-item' && (
          <>
            <h2 id="na-pf-confirm-title">Delete this project permanently?</h2>
            <p>
              &ldquo;{confirmDialog.item.title}&rdquo; will be{' '}
              <strong>permanently removed from the database</strong> along with
              its SEO URL metadata. This action cannot be undone.
            </p>
            <div className="na-admin-confirm-modal-actions">
              <button
                type="button"
                className="na-admin-button na-admin-button-secondary"
                onClick={() => setConfirmDialog(null)}
                disabled={actionBusy}
              >
                Cancel
              </button>
              <button
                type="button"
                className="na-admin-button na-admin-button-primary"
                onClick={() => void executePermanentDelete(confirmDialog.item)}
                disabled={actionBusy}
              >
                {actionBusy ? (
                  <LoaderCircle className="na-admin-spinner" size={15} />
                ) : (
                  <Trash2 size={15} />
                )}
                {actionBusy ? 'Deleting...' : 'Delete permanently'}
              </button>
            </div>
          </>
        )}

        {confirmDialog.kind === 'revert-item' && (
          <>
            <h2 id="na-pf-confirm-title">Revoke project to Unpublished Portfolio?</h2>
            <p>
              &ldquo;{confirmDialog.item.title}&rdquo; will move from Deleted Portfolio into{' '}
              <strong>Unpublished Portfolio</strong>.
            </p>
            <div className="na-admin-confirm-modal-actions">
              <button
                type="button"
                className="na-admin-button na-admin-button-secondary"
                onClick={() => setConfirmDialog(null)}
                disabled={actionBusy}
              >
                Cancel
              </button>
              <button
                type="button"
                className="na-admin-button na-admin-button-primary"
                onClick={() => void executeRevert(confirmDialog.item)}
                disabled={actionBusy}
              >
                {actionBusy ? (
                  <LoaderCircle className="na-admin-spinner" size={15} />
                ) : (
                  <RotateCcw size={15} />
                )}
                {actionBusy ? 'Revoking...' : 'OK, Move to Unpublished'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  ) : null

  if (previewOpen) {
    const previewItem = toFrontendPortfolioItem({
      ...draft,
      id: selectedId ?? 'preview',
    })

    return (
      <div className="na-admin-page na-admin-full-preview">
        {toastPortal}
        {confirmModal}
        <header className="na-admin-page-header">
          <div>
            <p className="na-admin-eyebrow">LIVE PORTFOLIO PREVIEW</p>
            <h1>{draft.title || 'Your portfolio project'}</h1>
            <p className="na-admin-subtitle">
              Click any text or cover photo to edit directly in the preview.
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
          <CMSPortfolioPage
            item={previewItem}
            onTextChange={updatePreviewText}
            onImageChange={(nextImage) => update('image', nextImage)}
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
              onClick={() => void saveItem()}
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

  if (!editing) {
    const displayed =
      activeTab === 'published'
        ? publishedItems
        : activeTab === 'unpublished'
          ? unpublishedItems
          : deletedItems

    const totalPages = Math.max(
      1,
      Math.ceil(displayed.length / ADMIN_PORTFOLIO_PER_PAGE),
    )
    const safePage = Math.min(currentPage, totalPages)
    const startIndex = (safePage - 1) * ADMIN_PORTFOLIO_PER_PAGE
    const paginatedItems = displayed.slice(
      startIndex,
      startIndex + ADMIN_PORTFOLIO_PER_PAGE,
    )

    function switchTab(nextTab: PortfolioTab) {
      setActiveTab(nextTab)
      setCurrentPage(1)
    }

    return (
      <main className="na-admin-page">
        {toastPortal}
        {confirmModal}

        <header className="na-admin-page-header">
          <div>
            <p className="na-admin-eyebrow">WEBSITE CONTENT</p>
            <h1>Portfolio</h1>
            <p className="na-admin-subtitle">
              Create, update, preview, soft-delete, and publish case studies with standardized WebP images.
            </p>
          </div>
          <div className="na-admin-service-header-actions">
            {missingDefaults && (
              <button
                className="na-admin-button na-admin-button-secondary"
                type="button"
                onClick={() => void importDefaultPortfolio()}
                disabled={saving}
              >
                <ArrowDownToLine size={16} aria-hidden="true" /> Import default projects
              </button>
            )}
            <button
              className="na-admin-button na-admin-button-primary"
              type="button"
              onClick={startCreate}
            >
              <Plus size={17} aria-hidden="true" /> Create new project
            </button>
          </div>
        </header>

        <section className="na-admin-stats-strip" aria-label="Portfolio statistics">
          <div className="na-admin-stat-card">
            <small>Total Projects</small>
            <strong>{stats.allTime.total}</strong>
          </div>
          <div className="na-admin-stat-card is-published">
            <small>Active Portfolio</small>
            <strong>{stats.allTime.active}</strong>
          </div>
          <div className="na-admin-stat-card is-unpublished">
            <small>Unpublished</small>
            <strong>{stats.allTime.unpublished}</strong>
          </div>
          <div className="na-admin-stat-card is-deleted">
            <small>Deleted</small>
            <strong>{stats.allTime.deleted}</strong>
          </div>
          <div className="na-admin-stat-card">
            <small>Published Today ({stats.today.date})</small>
            <strong>{stats.today.published}</strong>
          </div>
        </section>

        <div className="na-admin-tabs" role="tablist" aria-label="Portfolio sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'published'}
            className={`na-admin-tab${activeTab === 'published' ? ' is-active' : ''}`}
            onClick={() => switchTab('published')}
          >
            Active Portfolio <span>{publishedItems.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'unpublished'}
            className={`na-admin-tab${activeTab === 'unpublished' ? ' is-active' : ''}`}
            onClick={() => switchTab('unpublished')}
          >
            Unpublished Portfolio <span>{unpublishedItems.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'deleted'}
            className={`na-admin-tab${activeTab === 'deleted' ? ' is-active' : ''}`}
            onClick={() => switchTab('deleted')}
          >
            Deleted Portfolio <span>{deletedItems.length}</span>
          </button>
        </div>

        {error && (
          <p className="na-admin-error na-admin-list-message" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <div className="na-admin-service-loading">
            <LoaderCircle className="na-admin-spinner" size={20} /> Loading portfolio
          </div>
        ) : displayed.length ? (
          <>
            <section className="na-admin-blog-grid" aria-label={`${activeTab} portfolio`}>
              {paginatedItems.map((item) => (
                <article className="na-admin-blog-card is-interactive" key={item.id}>
                  <div
                    className="na-admin-blog-card-clickable"
                    onClick={() => {
                      if (activeTab !== 'deleted') startEdit(item)
                    }}
                  >
                    <span className="na-admin-blog-card-media">
                      {isDisplayableImage(item.image) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image} alt={item.title} />
                      ) : (
                        <span className="na-admin-blog-card-fallback" />
                      )}
                      <span className="na-admin-blog-card-badges">
                        <span className="na-admin-blog-card-category">
                          {item.industry || item.category}
                        </span>
                        <span
                          className={
                            item.deleted
                              ? 'na-admin-status is-deleted'
                              : item.published
                                ? 'na-admin-status is-published'
                                : 'na-admin-status'
                          }
                        >
                          {item.deleted
                            ? 'Deleted'
                            : item.published
                              ? 'Active'
                              : 'Unpublished'}
                        </span>
                      </span>
                    </span>
                    <span className="na-admin-blog-card-copy">
                      <strong>{item.title}</strong>
                      <small>{item.summary || item.client || item.slug}</small>
                    </span>
                  </div>

                  <div className="na-admin-blog-card-footer">
                    <span>
                      <small>{item.metricLabel || item.completedDate}</small>
                      <strong>{item.metricValue || item.client || item.slug}</strong>
                    </span>
                    {activeTab === 'deleted' ? (
                      <div className="na-admin-card-actions">
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-secondary na-admin-card-action-btn"
                          onClick={() => setConfirmDialog({ kind: 'revert-item', item })}
                        >
                          <RotateCcw size={14} aria-hidden="true" /> Revoke
                        </button>
                        <button
                          type="button"
                          className="na-admin-card-icon-btn is-danger"
                          onClick={() =>
                            setConfirmDialog({
                              kind: 'permanent-delete-item',
                              item,
                            })
                          }
                          title="Delete permanently from database"
                          aria-label={`Permanently delete ${item.title}`}
                        >
                          <Trash2 size={14} aria-hidden="true" /> Delete permanently
                        </button>
                      </div>
                    ) : (
                      <div className="na-admin-card-actions">
                        <button
                          type="button"
                          className="na-admin-card-icon-btn"
                          onClick={() => startEdit(item)}
                        >
                          <PencilLine size={14} aria-hidden="true" /> Edit{' '}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="na-admin-card-icon-btn is-danger"
                          onClick={() => setConfirmDialog({ kind: 'delete-item', item })}
                          title="Move to deleted portfolio"
                          aria-label={`Delete ${item.title}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </section>

            {displayed.length > ADMIN_PORTFOLIO_PER_PAGE && (
              <div className="na-admin-pagination-wrap">
                <nav className="na-admin-pagination" aria-label="Portfolio pagination">
                  <button
                    type="button"
                    className="na-admin-page-btn"
                    disabled={safePage === 1}
                    onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
                  >
                    <ChevronLeft size={14} aria-hidden="true" /> Prev
                  </button>
                  <div className="na-admin-page-numbers">
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(
                        (page) =>
                          totalPages <= 5 ||
                          page === 1 ||
                          page === totalPages ||
                          Math.abs(page - safePage) <= 1,
                      )
                      .map((page, idx, visible) => {
                        const prevPage = visible[idx - 1]
                        const showEllipsis = prevPage !== undefined && page - prevPage > 1
                        return (
                          <span key={page} className="na-admin-page-item">
                            {showEllipsis && <span className="na-admin-page-dots">…</span>}
                            <button
                              type="button"
                              aria-current={page === safePage ? 'page' : undefined}
                              className={`na-admin-page-num${page === safePage ? ' is-active' : ''}`}
                              onClick={() => setCurrentPage(page)}
                            >
                              {page}
                            </button>
                          </span>
                        )
                      })}
                  </div>
                  <button
                    type="button"
                    className="na-admin-page-btn"
                    disabled={safePage === totalPages}
                    onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
                  >
                    Next <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </nav>
              </div>
            )}
          </>
        ) : (
          <section className="na-admin-services-empty">
            <div className="na-admin-welcome-icon">
              <Plus size={19} aria-hidden="true" />
            </div>
            <div>
              <h2>
                {activeTab === 'published'
                  ? 'No active portfolio projects yet'
                  : activeTab === 'unpublished'
                    ? 'No unpublished projects'
                    : 'No deleted projects'}
              </h2>
              <p>Create a new case study or switch tabs to manage existing projects.</p>
            </div>
          </section>
        )}
      </main>
    )
  }

  return (
    <main className="na-admin-page">
      {toastPortal}
      {confirmModal}

      <header className="na-admin-page-header">
        <div>
          <button className="na-admin-back-button" type="button" onClick={backToList}>
            <ArrowLeft size={15} aria-hidden="true" /> All portfolio projects
          </button>
          <p className="na-admin-eyebrow">PORTFOLIO EDITOR</p>
          <h1>
            {selectedId === null ? 'Create a portfolio project' : draft.title || 'Edit project'}
          </h1>
          <p className="na-admin-subtitle">
            All uploaded images are automatically standardized to 1200×750 WebP and saved to Supabase Storage.
          </p>
        </div>
        <div className="na-admin-service-header-actions">
          {selectedId !== null && draft.published && draft.slug && (
            <a
              className="na-admin-button na-admin-button-secondary"
              href={`/portfolio/${draft.slug}`}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={15} aria-hidden="true" /> View live
            </a>
          )}
          <button
            className="na-admin-button na-admin-button-secondary"
            type="button"
            onClick={() => setPreviewOpen(true)}
          >
            <Eye size={16} aria-hidden="true" /> Preview page
          </button>
          {currentEditingItem && !currentEditingItem.deleted && (
            <button
              className="na-admin-button na-admin-button-danger-outline"
              type="button"
              onClick={() =>
                setConfirmDialog({ kind: 'delete-item', item: currentEditingItem })
              }
              disabled={saving || actionBusy}
            >
              <Trash2 size={15} aria-hidden="true" /> Delete
            </button>
          )}
        </div>
      </header>

      <form className="na-admin-form na-admin-service-form" onSubmit={saveItem}>
        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Project overview</h2>
              <p>Core details displayed on portfolio cards and the case study header.</p>
            </div>
          </div>
          <div className="na-admin-editor-grid">
            <label className="na-admin-field">
              <span>Project title</span>
              <input
                required
                maxLength={140}
                placeholder="e.g. Multi-Clinic Inquiry Engine"
                value={draft.title}
                onChange={(event) => {
                  const title = event.target.value
                  setDraft((current) => ({
                    ...current,
                    title,
                    slug: selectedId === null ? makeBlogSlug(title) : current.slug,
                  }))
                }}
              />
            </label>

            <label className="na-admin-field">
              <span>URL slug</span>
              <input
                required
                maxLength={140}
                value={draft.slug}
                onChange={(event) => update('slug', makeBlogSlug(event.target.value))}
              />
              <small>URL: /portfolio/{draft.slug || 'your-project-slug'}</small>
            </label>

            <label className="na-admin-field">
              <span>Client / Brand</span>
              <input
                placeholder="e.g. Apex Multispecialty"
                value={draft.client}
                onChange={(event) => update('client', event.target.value)}
              />
            </label>

            <label className="na-admin-field">
              <span>Category</span>
              <input
                placeholder="e.g. Healthcare • Lead Generation"
                value={draft.category}
                onChange={(event) => update('category', event.target.value)}
              />
            </label>

            <label className="na-admin-field">
              <span>Industry</span>
              <input
                placeholder="e.g. Healthcare, Real Estate, Retail"
                value={draft.industry}
                onChange={(event) => update('industry', event.target.value)}
              />
            </label>

            <label className="na-admin-field">
              <span>Completed date</span>
              <input
                type="date"
                value={draft.completedDate}
                onChange={(event) => update('completedDate', event.target.value)}
              />
            </label>

            <label className="na-admin-field">
              <span>Highlight metric label</span>
              <input
                placeholder="e.g. Qualified Calls"
                value={draft.metricLabel}
                onChange={(event) => update('metricLabel', event.target.value)}
              />
            </label>

            <label className="na-admin-field">
              <span>Highlight metric value</span>
              <input
                placeholder="e.g. 3.4x Growth"
                value={draft.metricValue}
                onChange={(event) => update('metricValue', event.target.value)}
              />
            </label>

            <label className="na-admin-field na-admin-field-wide">
              <span>Live URL (optional)</span>
              <input
                placeholder="https://example.com"
                value={draft.liveUrl}
                onChange={(event) => update('liveUrl', event.target.value)}
              />
            </label>

            <label className="na-admin-field na-admin-field-wide">
              <span>Summary</span>
              <textarea
                rows={3}
                placeholder="Brief outcome summary shown on cards and top of the page..."
                value={draft.summary}
                onChange={(event) => update('summary', event.target.value)}
              />
            </label>
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Cover photo &amp; gallery (1200×750 WebP)</h2>
              <p>
                Every uploaded photo (JPG, PNG, WebP) is automatically resized to uniform 1200×750 WebP and stored in Supabase Storage.
              </p>
            </div>
            <label className="na-admin-button na-admin-button-secondary">
              {uploadingImage ? (
                <LoaderCircle className="na-admin-spinner" size={16} />
              ) : (
                <ImagePlus size={16} aria-hidden="true" />
              )}
              <span>{uploadingImage ? 'Uploading...' : 'Upload cover photo'}</span>
              <input
                type="file"
                accept="image/*,.webp"
                hidden
                onChange={(event) => void handleCoverImagePick(event)}
              />
            </label>
          </div>

          <div className="na-admin-photo-editor">
            <div className="na-admin-photo-preview-box">
              {isDisplayableImage(draft.image) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={draft.image} alt={draft.title || 'Cover preview'} />
              ) : (
                <span>No cover photo selected</span>
              )}
            </div>

            <div className="na-admin-photo-controls">
              <label className="na-admin-field">
                <span>Cover image URL or path</span>
                <input
                  placeholder="/images/blog-strategy.webp"
                  value={draft.image}
                  onChange={(event) => update('image', event.target.value)}
                />
                <small>Supports WebP, PNG, JPG. Uploaded photos save to Supabase Storage.</small>
              </label>

              <div>
                <div className="na-admin-gallery-header">
                  <span>Project gallery ({draft.gallery.length})</span>
                  <label className="na-admin-button na-admin-button-secondary na-admin-page-btn">
                    {uploadingGallery ? (
                      <LoaderCircle className="na-admin-spinner" size={14} />
                    ) : (
                      <Plus size={14} aria-hidden="true" />
                    )}
                    <span>{uploadingGallery ? 'Uploading...' : 'Add gallery photos'}</span>
                    <input
                      type="file"
                      accept="image/*,.webp"
                      multiple
                      hidden
                      onChange={(event) => void handleGalleryPick(event)}
                    />
                  </label>
                </div>

                {draft.gallery.length > 0 && (
                  <div className="na-admin-gallery-grid">
                    {draft.gallery.map((imgUrl, idx) => (
                      <div className="na-admin-gallery-item" key={`gal-${idx}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imgUrl} alt={`Gallery ${idx + 1}`} />
                        <button
                          type="button"
                          className="na-admin-gallery-remove"
                          onClick={() =>
                            update(
                              'gallery',
                              draft.gallery.filter((_, i) => i !== idx),
                            )
                          }
                          aria-label={`Remove gallery image ${idx + 1}`}
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Challenge, solution &amp; deliverables</h2>
              <p>Explain the client problem, NextAd&apos;s strategy, and key deliverables.</p>
            </div>
          </div>
          <div className="na-admin-editor-grid">
            <label className="na-admin-field na-admin-field-wide">
              <span>The challenge</span>
              <textarea
                rows={3}
                value={draft.challenge}
                onChange={(event) => update('challenge', event.target.value)}
              />
            </label>
            <label className="na-admin-field na-admin-field-wide">
              <span>Our solution</span>
              <textarea
                rows={3}
                value={draft.solution}
                onChange={(event) => update('solution', event.target.value)}
              />
            </label>
            <label className="na-admin-field na-admin-field-wide">
              <span>Key deliverables</span>
              <textarea
                rows={4}
                value={draft.deliverables.join('\n')}
                onChange={(event) =>
                  update('deliverables', event.target.value.split('\n'))
                }
              />
              <small>Write one deliverable per line.</small>
            </label>
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Key results</h2>
              <p>Measurable metrics highlighted at the top of the case study.</p>
            </div>
            <button
              className="na-admin-button na-admin-button-secondary"
              type="button"
              onClick={() =>
                update('results', [...draft.results, { label: '', value: '' }])
              }
            >
              <Plus size={15} /> Add metric
            </button>
          </div>
          <div className="na-admin-repeat-list">
            {draft.results.map((metric, index) => (
              <fieldset className="na-admin-repeat-item" key={`metric-${index}`}>
                <legend>Metric {index + 1}</legend>
                <button
                  className="na-admin-remove-button"
                  type="button"
                  onClick={() =>
                    update(
                      'results',
                      draft.results.filter((_, i) => i !== index),
                    )
                  }
                  aria-label={`Remove metric ${index + 1}`}
                >
                  <X size={16} />
                </button>
                <div className="na-admin-editor-grid">
                  <label className="na-admin-field">
                    <span>Value</span>
                    <input
                      placeholder="e.g. 3.4x or -42%"
                      value={metric.value}
                      onChange={(event) =>
                        updateResult(index, { value: event.target.value })
                      }
                    />
                  </label>
                  <label className="na-admin-field">
                    <span>Label</span>
                    <input
                      placeholder="e.g. Qualified Calls"
                      value={metric.label}
                      onChange={(event) =>
                        updateResult(index, { label: event.target.value })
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
              <h2>Case study sections</h2>
              <p>Detailed execution breakdown with headings, paragraphs, and bullets.</p>
            </div>
            <button
              className="na-admin-button na-admin-button-secondary"
              type="button"
              onClick={() =>
                update('sections', [
                  ...draft.sections,
                  { heading: '', paragraphs: [''], bullets: [] },
                ])
              }
            >
              <Plus size={15} /> Add section
            </button>
          </div>
          <div className="na-admin-repeat-list">
            {draft.sections.map((section, index) => (
              <fieldset className="na-admin-repeat-item" key={`section-${index}`}>
                <legend>Section {index + 1}</legend>
                <button
                  className="na-admin-remove-button"
                  type="button"
                  onClick={() =>
                    update(
                      'sections',
                      draft.sections.filter((_, i) => i !== index),
                    )
                  }
                  aria-label={`Remove section ${index + 1}`}
                >
                  <X size={16} />
                </button>
                <label className="na-admin-field">
                  <span>Heading</span>
                  <input
                    value={section.heading}
                    onChange={(event) =>
                      updateSection(index, { heading: event.target.value })
                    }
                  />
                </label>
                <label className="na-admin-field">
                  <span>Paragraphs</span>
                  <textarea
                    rows={4}
                    value={section.paragraphs.join('\n\n')}
                    onChange={(event) =>
                      updateSection(index, {
                        paragraphs: event.target.value.split(/\n+/),
                      })
                    }
                  />
                </label>
                <label className="na-admin-field">
                  <span>Bullet points (optional)</span>
                  <textarea
                    rows={3}
                    value={section.bullets.join('\n')}
                    onChange={(event) =>
                      updateSection(index, {
                        bullets: event.target.value.split('\n'),
                      })
                    }
                  />
                </label>
              </fieldset>
            ))}
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Client testimonial (optional)</h2>
              <p>Quote shown near the bottom of the portfolio case study.</p>
            </div>
          </div>
          <div className="na-admin-editor-grid">
            <label className="na-admin-field na-admin-field-wide">
              <span>Quote</span>
              <textarea
                rows={2}
                value={draft.testimonialQuote}
                onChange={(event) => update('testimonialQuote', event.target.value)}
              />
            </label>
            <label className="na-admin-field">
              <span>Author / Role</span>
              <input
                placeholder="e.g. Clinic Operations Lead"
                value={draft.testimonialAuthor}
                onChange={(event) => update('testimonialAuthor', event.target.value)}
              />
            </label>
          </div>
        </section>

        <div className="na-admin-form-footer na-admin-service-form-footer">
          <label className="na-admin-publish-toggle">
            <input
              type="checkbox"
              checked={draft.published}
              onChange={(event) => update('published', event.target.checked)}
            />
            <span>Show this project on the website (uncheck for Unpublished)</span>
          </label>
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
              <Eye size={16} aria-hidden="true" /> Preview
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
              {saving ? 'Saving' : selectedId === null ? 'Publish project' : 'Save changes'}
            </button>
          </div>
        </div>
      </form>
    </main>
  )
}
