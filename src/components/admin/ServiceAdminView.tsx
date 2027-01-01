'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowDownToLine,
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  LoaderCircle,
  PencilLine,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { todayIsoDate } from '@/data/cmsBlog'
import {
  parseCMSService,
  sortServicesByOrder,
  type CMSService,
  type CMSServiceFAQ,
  type CMSServiceInput,
  type CMSServiceSection,
  type CMSServiceStep,
  type ServiceStatsResponse,
} from '@/data/cmsService'
import CMSServicePage, { type ServicePreviewField } from '@/components/sections/CMSServicePage'
import { services as defaultServices } from '@/data/services'
import { serviceDetails } from '@/data/serviceDetails'

type ServiceTab = 'published' | 'unpublished' | 'deleted'

const ADMIN_SERVICES_PER_PAGE = 10

type ConfirmDialogState =
  | { kind: 'delete-service'; service: CMSService }
  | { kind: 'permanent-delete-service'; service: CMSService }
  | { kind: 'revert-service'; service: CMSService }
  | null

type ToastState = {
  id: number
  kind: 'success' | 'error'
  text: string
} | null

const emptyService: CMSServiceInput = {
  title: '',
  slug: '',
  category: '',
  description: '',
  metricLabel: '',
  metricValue: '',
  eyebrow: '',
  intro: '',
  focus: '',
  accent: '#48A9FF',
  secondary: '#8FE8FF',
  background: '#071725',
  surface: '#10283A',
  sections: [],
  process: [],
  outcomes: [],
  faqs: [],
  sortOrder: 0,
  published: true,
  status: 'published',
  deleted: false,
  deletedAt: '',
  publishedAt: '',
}

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export default function ServiceAdminView({
  initialServices = [],
  initialStats,
}: {
  initialServices?: CMSService[]
  initialStats?: ServiceStatsResponse
}) {
  const [services, setServices] = useState<CMSService[]>(initialServices)
  const [stats, setStats] = useState<ServiceStatsResponse>(
    initialStats ?? {
      today: { date: todayIsoDate(), published: 0, unpublished: 0 },
      allTime: { total: 0, active: 0, published: 0, unpublished: 0, deleted: 0 },
    },
  )
  const [activeTab, setActiveTab] = useState<ServiceTab>('published')
  const [currentPage, setCurrentPage] = useState(1)
  const [draft, setDraft] = useState<CMSServiceInput>(emptyService)
  const [selectedId, setSelectedId] = useState<string | number | null>(null)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(initialServices.length === 0)
  const [saving, setSaving] = useState(false)
  const [actionBusy, setActionBusy] = useState(false)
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
      const response = await fetch('/api/services/stats', {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      if (!response.ok) return
      const next = (await response.json()) as ServiceStatsResponse
      setStats(next)
    } catch {
      // Ignore transient stats refresh failure.
    }
  }

  async function loadServices() {
    setLoading(true)
    setError('')
    try {
      const [servicesRes, statsRes] = await Promise.all([
        fetch('/api/services?depth=0&limit=200&sort=sortOrder', {
          credentials: 'same-origin',
          cache: 'no-store',
        }),
        fetch('/api/services/stats', {
          credentials: 'same-origin',
          cache: 'no-store',
        }),
      ])
      if (!servicesRes.ok) throw new Error('Could not load services.')
      const result = (await servicesRes.json()) as { docs?: Record<string, unknown>[] }
      setServices(sortServicesByOrder((result.docs ?? []).map(parseCMSService)))
      if (statsRes.ok) {
        const statsData = (await statsRes.json()) as ServiceStatsResponse
        setStats(statsData)
      }
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load services.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialServices.length > 0) return
    const controller = new AbortController()

    void Promise.all([
      fetch('/api/services?depth=0&limit=200&sort=sortOrder', {
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      }),
      fetch('/api/services/stats', {
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      }),
    ])
      .then(async ([servicesRes, statsRes]) => {
        if (!servicesRes.ok) throw new Error('Could not load services.')
        const result = (await servicesRes.json()) as { docs?: Record<string, unknown>[] }
        if (!controller.signal.aborted) {
          setServices(sortServicesByOrder((result.docs ?? []).map(parseCMSService)))
        }
        if (statsRes.ok && !controller.signal.aborted) {
          const statsData = (await statsRes.json()) as ServiceStatsResponse
          setStats(statsData)
        }
      })
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(loadError instanceof Error ? loadError.message : 'Could not load services.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [initialServices.length])

  const publishedServices = useMemo(
    () =>
      sortServicesByOrder(
        services.filter((s) => !s.deleted && s.status === 'published'),
      ),
    [services],
  )
  const unpublishedServices = useMemo(
    () => services.filter((s) => !s.deleted && s.status !== 'published'),
    [services],
  )
  const deletedServices = useMemo(
    () => services.filter((s) => s.deleted || s.status === 'deleted'),
    [services],
  )

  const currentEditingService = useMemo(
    () => (selectedId !== null ? services.find((s) => s.id === selectedId) ?? null : null),
    [services, selectedId],
  )

  function startCreate() {
    setEditing(true)
    setSelectedId(null)
    setDraft({
      ...emptyService,
      sortOrder: publishedServices.length + 1,
    })
    setMessage('')
    setError('')
  }

  function startEdit(service: CMSService) {
    setEditing(true)
    setSelectedId(service.id)
    setDraft({
      ...service,
      sections: service.sections.map((section) => ({ ...section, points: [...section.points] })),
      process: service.process.map((step) => ({ ...step })),
      outcomes: [...service.outcomes],
      faqs: service.faqs.map((faq) => ({ ...faq })),
    })
    setMessage('')
    setError('')
  }

  function backToList() {
    setPreviewOpen(false)
    setEditing(false)
    setSelectedId(null)
    setDraft({ ...emptyService })
    setMessage('')
    setError('')
  }

  function update<K extends keyof CMSServiceInput>(key: K, value: CMSServiceInput[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function updateSection(index: number, patch: Partial<CMSServiceSection>) {
    update('sections', draft.sections.map((section, itemIndex) => itemIndex === index ? { ...section, ...patch } : section))
  }

  function updateStep(index: number, patch: Partial<CMSServiceStep>) {
    update('process', draft.process.map((step, itemIndex) => itemIndex === index ? { ...step, ...patch } : step))
  }

  function updateFAQ(index: number, patch: Partial<CMSServiceFAQ>) {
    update('faqs', draft.faqs.map((faq, itemIndex) => itemIndex === index ? { ...faq, ...patch } : faq))
  }

  function updatePreviewText(field: ServicePreviewField, value: string, index?: number, nestedIndex?: number) {
    if (field === 'title') {
      setDraft((current) => ({ ...current, title: value, slug: selectedId === null ? makeSlug(value) : current.slug }))
    } else if (field === 'eyebrow' || field === 'intro' || field === 'focus' || field === 'metricLabel' || field === 'metricValue') {
      update(field, value)
    } else if (field === 'sectionTitle' && index !== undefined) {
      updateSection(index, { title: value })
    } else if (field === 'sectionDescription' && index !== undefined) {
      updateSection(index, { description: value })
    } else if (field === 'sectionPoint' && index !== undefined && nestedIndex !== undefined) {
      updateSection(index, { points: draft.sections[index].points.map((point, pointIndex) => pointIndex === nestedIndex ? value : point) })
    } else if (field === 'processTitle' && index !== undefined) {
      updateStep(index, { title: value })
    } else if (field === 'processDescription' && index !== undefined) {
      updateStep(index, { description: value })
    } else if (field === 'outcome' && index !== undefined) {
      update('outcomes', draft.outcomes.map((outcome, itemIndex) => itemIndex === index ? value : outcome))
    } else if (field === 'faqQuestion' && index !== undefined) {
      updateFAQ(index, { question: value })
    } else if (field === 'faqAnswer' && index !== undefined) {
      updateFAQ(index, { answer: value })
    }
  }

  async function saveService(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    const slug = makeSlug(draft.slug || draft.title)
    if (!draft.title.trim() || !slug) {
      setError('Enter a service name before saving.')
      return
    }
    setSaving(true)
    setMessage('')
    setError('')

    const nextPublishedAt =
      draft.published && !draft.publishedAt ? new Date().toISOString() : draft.publishedAt

    const body: CMSServiceInput = {
      ...draft,
      title: draft.title.trim(),
      slug,
      sections: draft.sections.filter((section) => section.title.trim() || section.description.trim() || section.points.some(Boolean)),
      process: draft.process.filter((step) => step.title.trim() || step.description.trim()),
      outcomes: draft.outcomes.filter(Boolean),
      faqs: draft.faqs.filter((faq) => faq.question.trim() || faq.answer.trim()),
      published: draft.published,
      status: draft.published ? 'published' : 'unpublished',
      deleted: false,
      deletedAt: '',
      publishedAt: nextPublishedAt,
    }

    try {
      const response = await fetch(selectedId === null ? '/api/services' : `/api/services/${selectedId}`, {
        method: selectedId === null ? 'POST' : 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!response.ok) {
        const result = await response.json().catch(() => null) as { errors?: { message?: string }[] } | null
        throw new Error(result?.errors?.[0]?.message ?? 'Could not save this service.')
      }
      const raw = (await response.json()) as { doc?: Record<string, unknown> } & Record<string, unknown>
      const saved = parseCMSService(raw.doc ?? raw)
      setEditing(true)
      setSelectedId(saved.id)
      setDraft({ ...saved })
      setServices((current) =>
        sortServicesByOrder([
          saved,
          ...current.filter((service) => service.id !== saved.id),
        ]),
      )
      setActiveTab(saved.published ? 'published' : 'unpublished')
      setCurrentPage(1)
      const toastText = saved.published
        ? 'Service saved and active.'
        : 'Service saved to Unpublished Services.'
      setMessage(toastText)
      showToast(toastText)
      void refreshStats()
    } catch (saveError) {
      const errMsg = saveError instanceof Error ? saveError.message : 'Could not save this service.'
      setError(errMsg)
      showToast(errMsg, 'error')
    } finally {
      setSaving(false)
    }
  }

  async function moveServiceOrder(serviceId: string | number, delta: -1 | 1) {
    const ordered = [...publishedServices]
    const currentIndex = ordered.findIndex(
      (item) => String(item.id) === String(serviceId),
    )
    const targetIndex = currentIndex + delta
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= ordered.length) {
      return
    }

    const [moved] = ordered.splice(currentIndex, 1)
    ordered.splice(targetIndex, 0, moved)

    const orderMap = new Map<string, number>()
    ordered.forEach((item, idx) => {
      orderMap.set(String(item.id), idx + 1)
    })

    setServices((current) =>
      sortServicesByOrder(
        current.map((item) =>
          orderMap.has(String(item.id))
            ? { ...item, sortOrder: orderMap.get(String(item.id))! }
            : item,
        ),
      ),
    )

    setActionBusy(true)
    try {
      const response = await fetch('/api/admin/services/reorder', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: ordered.map((item) => item.id) }),
      })
      if (!response.ok) {
        throw new Error('Could not save display order.')
      }
      showToast(`"${moved.title}" moved to position #${targetIndex + 1}.`)
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not save display order.',
        'error',
      )
      void loadServices()
    } finally {
      setActionBusy(false)
    }
  }

  async function executeSoftDeleteService(service: CMSService) {
    setActionBusy(true)
    try {
      const response = await fetch(`/api/admin/services/${service.id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      })
      const data = (await response.json().catch(() => null)) as {
        doc?: Record<string, unknown>
        error?: string
        message?: string
      } | null
      if (!response.ok) {
        throw new Error(data?.error ?? 'Could not delete this service.')
      }
      const updated = data?.doc
        ? parseCMSService(data.doc)
        : { ...service, deleted: true, status: 'deleted' as const, published: false }

      setServices((current) =>
        current.map((item) => (item.id === service.id ? updated : item)),
      )
      if (selectedId === service.id) {
        backToList()
      }
      setActiveTab('deleted')
      setCurrentPage(1)
      showToast(data?.message ?? 'Service moved to Deleted Services.')
      void refreshStats()
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not delete this service.',
        'error',
      )
    } finally {
      setActionBusy(false)
      setConfirmDialog(null)
    }
  }

  async function executePermanentDeleteService(service: CMSService) {
    setActionBusy(true)
    try {
      const response = await fetch(
        `/api/admin/services/${service.id}?permanent=true`,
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
          data?.error ?? 'Could not permanently delete this service.',
        )
      }
      setServices((current) => current.filter((item) => item.id !== service.id))
      if (selectedId === service.id) {
        backToList()
      }
      showToast(data?.message ?? 'Service permanently deleted from database.')
      void refreshStats()
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Could not permanently delete this service.',
        'error',
      )
    } finally {
      setActionBusy(false)
      setConfirmDialog(null)
    }
  }

  async function executeRevertService(service: CMSService) {
    setActionBusy(true)
    try {
      const response = await fetch(`/api/admin/services/${service.id}/revert`, {
        method: 'POST',
        credentials: 'same-origin',
      })
      const data = (await response.json().catch(() => null)) as {
        doc?: Record<string, unknown>
        error?: string
        message?: string
      } | null
      if (!response.ok) {
        throw new Error(data?.error ?? 'Could not revoke this service.')
      }
      const updated = data?.doc
        ? parseCMSService(data.doc)
        : {
            ...service,
            deleted: false,
            status: 'unpublished' as const,
            published: false,
            deletedAt: '',
          }

      setServices((current) =>
        current.map((item) => (item.id === service.id ? updated : item)),
      )
      setActiveTab('unpublished')
      setCurrentPage(1)
      showToast(data?.message ?? 'Service revoked to Unpublished Services.')
      void refreshStats()
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not revoke this service.',
        'error',
      )
    } finally {
      setActionBusy(false)
      setConfirmDialog(null)
    }
  }

  async function importCurrentServices() {
    setSaving(true)
    setMessage('')
    setError('')
    try {
      const existingSlugs = new Set(services.map((service) => service.slug))
      let orderIndex = 0
      for (const service of defaultServices) {
        orderIndex += 1
        const slug = service.href.split('/').pop() || service.id
        const detail = serviceDetails[service.id]
        if (existingSlugs.has(slug) || !detail) continue
        const body: CMSServiceInput = {
          title: service.title,
          slug,
          category: service.category,
          description: service.description,
          metricLabel: service.metricLabel,
          metricValue: service.metricValue,
          eyebrow: detail.eyebrow,
          intro: detail.intro,
          focus: detail.focus,
          accent: detail.accent,
          secondary: detail.secondary,
          background: detail.background,
          surface: detail.surface,
          sections: detail.sections,
          process: detail.process,
          outcomes: detail.outcomes,
          faqs: detail.faqs,
          sortOrder: orderIndex,
          published: true,
          status: 'published',
          deleted: false,
          deletedAt: '',
          publishedAt: new Date().toISOString(),
        }
        const response = await fetch('/api/services', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        if (!response.ok) {
          const result = await response.json().catch(() => null) as { errors?: { message?: string }[] } | null
          throw new Error(result?.errors?.[0]?.message ?? `Could not import ${service.title}.`)
        }
        existingSlugs.add(slug)
      }
      await loadServices()
      showToast('Existing services imported and ready to edit.')
    } catch (importError) {
      showToast(
        importError instanceof Error ? importError.message : 'Could not import existing services.',
        'error',
      )
    } finally {
      setSaving(false)
    }
  }

  const missingDefaultServices = defaultServices.some(
    (service) => !services.some((saved) => saved.slug === service.href.split('/').pop()),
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
        aria-labelledby="na-service-confirm-title"
        className="na-admin-confirm-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="na-admin-confirm-icon">
          <AlertTriangle size={22} aria-hidden="true" />
        </div>
        {confirmDialog.kind === 'delete-service' && (
          <>
            <h2 id="na-service-confirm-title">Want to delete this service?</h2>
            <p>
              &ldquo;{confirmDialog.service.title}&rdquo; will be moved to the{' '}
              <strong>Deleted Services</strong> section (it is not permanently deleted).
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
                onClick={() => void executeSoftDeleteService(confirmDialog.service)}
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

        {confirmDialog.kind === 'permanent-delete-service' && (
          <>
            <h2 id="na-service-confirm-title">Delete this service permanently?</h2>
            <p>
              &ldquo;{confirmDialog.service.title}&rdquo; will be{' '}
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
                onClick={() =>
                  void executePermanentDeleteService(confirmDialog.service)
                }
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

        {confirmDialog.kind === 'revert-service' && (
          <>
            <h2 id="na-service-confirm-title">Revoke service to Unpublished Services?</h2>
            <p>
              &ldquo;{confirmDialog.service.title}&rdquo; will be moved from Deleted Services into{' '}
              <strong>Unpublished Services</strong>.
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
                onClick={() => void executeRevertService(confirmDialog.service)}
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
    return (
      <div className="na-admin-page na-admin-full-preview">
        {toastPortal}
        {confirmModal}
        <header className="na-admin-page-header">
          <div>
            <p className="na-admin-eyebrow">LIVE SERVICE PREVIEW</p>
            <h1>{draft.title || 'Your service page'}</h1>
            <p className="na-admin-subtitle">Click the page text to edit it. Changes stay in this draft until you save.</p>
          </div>
          <button className="na-admin-button na-admin-button-secondary" type="button" onClick={() => setPreviewOpen(false)}>
            <ArrowLeft size={16} aria-hidden="true" /> Edit form
          </button>
        </header>
        <CMSServicePage service={{ ...draft, id: selectedId ?? 'preview' }} onTextChange={updatePreviewText} />
        <footer className="na-admin-preview-actionbar">
          <div className="na-admin-preview-action-message" aria-live="polite">
            {message && <span className="na-admin-success"><Check size={15} />{message}</span>}
            {error && <span className="na-admin-error" role="alert">{error}</span>}
          </div>
          <div className="na-admin-preview-action-buttons">
            <button className="na-admin-button na-admin-button-secondary" type="button" onClick={() => setPreviewOpen(false)} disabled={saving}>Back to form</button>
            <button className="na-admin-button na-admin-button-primary" type="button" onClick={() => void saveService()} disabled={saving}>
              {saving ? <LoaderCircle className="na-admin-spinner" size={16} /> : <Save size={16} aria-hidden="true" />}
              {saving ? 'Saving' : 'Save changes'}
            </button>
          </div>
        </footer>
      </div>
    )
  }

  if (!editing) {
    const displayedServices =
      activeTab === 'published'
        ? publishedServices
        : activeTab === 'unpublished'
          ? unpublishedServices
          : deletedServices

    const totalPages = Math.max(1, Math.ceil(displayedServices.length / ADMIN_SERVICES_PER_PAGE))
    const safePage = Math.min(currentPage, totalPages)
    const startIndex = (safePage - 1) * ADMIN_SERVICES_PER_PAGE
    const paginatedServices = displayedServices.slice(
      startIndex,
      startIndex + ADMIN_SERVICES_PER_PAGE,
    )

    function switchTab(nextTab: ServiceTab) {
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
            <h1>Services</h1>
            <p className="na-admin-subtitle">Create, edit, soft-delete, and revoke service pages.</p>
          </div>
          <div className="na-admin-service-header-actions">
            {missingDefaultServices && (
              <button className="na-admin-button na-admin-button-secondary" type="button" onClick={() => void importCurrentServices()} disabled={saving}>
                <ArrowDownToLine size={16} aria-hidden="true" /> Import current services
              </button>
            )}
            <button className="na-admin-button na-admin-button-primary" type="button" onClick={startCreate}>
              <Plus size={17} aria-hidden="true" /> Create new service
            </button>
          </div>
        </header>

        {/* Stats strip from /api/services/stats */}
        <section className="na-admin-stats-strip" aria-label="Service statistics">
          <div className="na-admin-stat-card">
            <small>Total Services</small>
            <strong>{stats.allTime.total}</strong>
          </div>
          <div className="na-admin-stat-card is-published">
            <small>Active Services</small>
            <strong>{stats.allTime.active}</strong>
          </div>
          <div className="na-admin-stat-card is-unpublished">
            <small>Unpublished Services</small>
            <strong>{stats.allTime.unpublished}</strong>
          </div>
          <div className="na-admin-stat-card is-deleted">
            <small>Deleted Services</small>
            <strong>{stats.allTime.deleted}</strong>
          </div>
          <div className="na-admin-stat-card">
            <small>Published Today ({stats.today.date})</small>
            <strong>{stats.today.published}</strong>
          </div>
        </section>

        {/* Section tabs */}
        <div className="na-admin-tabs" role="tablist" aria-label="Service status sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'published'}
            className={`na-admin-tab${activeTab === 'published' ? ' is-active' : ''}`}
            onClick={() => switchTab('published')}
          >
            Active Services <span>{publishedServices.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'unpublished'}
            className={`na-admin-tab${activeTab === 'unpublished' ? ' is-active' : ''}`}
            onClick={() => switchTab('unpublished')}
          >
            Unpublished Services <span>{unpublishedServices.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'deleted'}
            className={`na-admin-tab${activeTab === 'deleted' ? ' is-active' : ''}`}
            onClick={() => switchTab('deleted')}
          >
            Deleted Services <span>{deletedServices.length}</span>
          </button>
        </div>

        {error && <p className="na-admin-error na-admin-list-message" role="alert">{error}</p>}

        {loading ? (
          <div className="na-admin-service-loading"><LoaderCircle className="na-admin-spinner" size={20} /> Loading services</div>
        ) : displayedServices.length ? (
          <>
            <section className="na-admin-service-grid" aria-label={`${activeTab} services`}>
              {paginatedServices.map((service, cardIndex) => {
                const overallIndex = startIndex + cardIndex
                return (
                <article
                  className="na-admin-service-card is-interactive"
                  key={service.id}
                  style={{ '--service-accent': service.accent, '--service-secondary': service.secondary } as React.CSSProperties}
                >
                  <div
                    className="na-admin-service-card-clickable"
                    onClick={() => {
                      if (activeTab !== 'deleted') startEdit(service)
                    }}
                  >
                    <span className="na-admin-service-card-art">
                      <span className="na-admin-service-card-category">
                        {activeTab === 'published' ? `#${overallIndex + 1} · ` : ''}
                        {service.category || 'Digital service'}
                      </span>
                      <span
                        className={
                          service.deleted
                            ? 'na-admin-status is-deleted'
                            : service.published
                              ? 'na-admin-status is-published'
                              : 'na-admin-status'
                        }
                      >
                        {service.deleted
                          ? 'Deleted'
                          : service.published
                            ? 'Active'
                            : 'Unpublished'}
                      </span>
                      <strong aria-hidden="true">{service.title.trim().charAt(0).toUpperCase() || 'S'}</strong>
                    </span>
                    <span className="na-admin-service-card-copy">
                      <strong>{service.title}</strong>
                      <small>{service.description || service.focus || service.slug}</small>
                    </span>
                  </div>

                  <div className="na-admin-service-card-footer">
                    <span>
                      <small>{service.metricLabel || 'Service focus'}</small>
                      <strong>{service.metricValue || service.category || service.slug}</strong>
                    </span>
                    {activeTab === 'deleted' ? (
                      <div className="na-admin-card-actions">
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-secondary na-admin-card-action-btn"
                          onClick={() => setConfirmDialog({ kind: 'revert-service', service })}
                        >
                          <RotateCcw size={14} aria-hidden="true" /> Revoke
                        </button>
                        <button
                          type="button"
                          className="na-admin-card-icon-btn is-danger"
                          onClick={() =>
                            setConfirmDialog({
                              kind: 'permanent-delete-service',
                              service,
                            })
                          }
                          title="Delete permanently from database"
                          aria-label={`Permanently delete ${service.title}`}
                        >
                          <Trash2 size={14} aria-hidden="true" /> Delete permanently
                        </button>
                      </div>
                    ) : (
                      <div className="na-admin-card-actions">
                        {activeTab === 'published' && (
                          <>
                            <button
                              type="button"
                              className="na-admin-card-icon-btn"
                              disabled={overallIndex === 0 || actionBusy}
                              onClick={() => void moveServiceOrder(service.id, -1)}
                              title="Move up"
                              aria-label={`Move ${service.title} up`}
                            >
                              <ArrowUp size={14} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="na-admin-card-icon-btn"
                              disabled={overallIndex >= publishedServices.length - 1 || actionBusy}
                              onClick={() => void moveServiceOrder(service.id, 1)}
                              title="Move down"
                              aria-label={`Move ${service.title} down`}
                            >
                              <ArrowDown size={14} aria-hidden="true" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          className="na-admin-card-icon-btn"
                          onClick={() => startEdit(service)}
                        >
                          <PencilLine size={14} aria-hidden="true" /> Edit <ArrowUpRight size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="na-admin-card-icon-btn is-danger"
                          onClick={() => setConfirmDialog({ kind: 'delete-service', service })}
                          title="Move to deleted services"
                          aria-label={`Delete ${service.title}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
                )
              })}
            </section>

            {displayedServices.length > ADMIN_SERVICES_PER_PAGE && (
              <div className="na-admin-pagination-wrap">
                <nav className="na-admin-pagination" aria-label="Services pagination">
                  <button
                    type="button"
                    className="na-admin-page-btn"
                    disabled={safePage === 1}
                    onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
                    aria-label="Previous page"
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
                    aria-label="Next page"
                  >
                    Next <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </nav>
              </div>
            )}
          </>
        ) : (
          <section className="na-admin-services-empty">
            <div className="na-admin-welcome-icon"><Plus size={19} aria-hidden="true" /></div>
            <div>
              <h2>
                {activeTab === 'published'
                  ? 'No active services yet'
                  : activeTab === 'unpublished'
                    ? 'No unpublished services'
                    : 'No deleted services'}
              </h2>
              <p>
                {activeTab === 'deleted'
                  ? 'Soft-deleted services will appear here so you can revoke them anytime.'
                  : 'Create a service, import existing services, or switch tabs.'}
              </p>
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
            <ArrowLeft size={15} aria-hidden="true" /> All services
          </button>
          <p className="na-admin-eyebrow">SERVICE EDITOR</p>
          <h1>{selectedId === null ? 'Create a service' : (draft.title || 'Edit service')}</h1>
          <p className="na-admin-subtitle">Edit the page content, colors, and sections. Save changes to the content database.</p>
        </div>
        <div className="na-admin-service-header-actions">
          <button className="na-admin-button na-admin-button-secondary" type="button" onClick={() => setPreviewOpen(true)}>
            <Eye size={16} aria-hidden="true" /> Preview page
          </button>
          {currentEditingService && !currentEditingService.deleted && (
            <button
              className="na-admin-button na-admin-button-danger-outline"
              type="button"
              onClick={() => setConfirmDialog({ kind: 'delete-service', service: currentEditingService })}
              disabled={saving || actionBusy}
            >
              <Trash2 size={15} aria-hidden="true" /> Delete
            </button>
          )}
        </div>
      </header>

      <form className="na-admin-form na-admin-service-form" onSubmit={saveService}>
        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading"><div><h2>Service overview</h2><p>These details appear on service cards and at the top of the page.</p></div></div>
          <div className="na-admin-editor-grid">
            <label className="na-admin-field"><span>Service name</span><input required maxLength={120} value={draft.title} onChange={(event) => { const title = event.target.value; setDraft((current) => ({ ...current, title, slug: selectedId === null ? makeSlug(title) : current.slug })) }} /></label>
            <label className="na-admin-field"><span>Page URL slug</span><input required maxLength={120} value={draft.slug} onChange={(event) => update('slug', makeSlug(event.target.value))} /><small>URL: /services/{draft.slug || 'your-service'}</small></label>
            <label className="na-admin-field"><span>Category</span><input value={draft.category} onChange={(event) => update('category', event.target.value)} /></label>
            <label className="na-admin-field"><span>Card focus label</span><input value={draft.metricLabel} onChange={(event) => update('metricLabel', event.target.value)} /></label>
            <label className="na-admin-field"><span>Card focus value</span><input value={draft.metricValue} onChange={(event) => update('metricValue', event.target.value)} /></label>
            <label className="na-admin-field"><span>Page eyebrow</span><input value={draft.eyebrow} onChange={(event) => update('eyebrow', event.target.value)} /></label>
            <label className="na-admin-field">
              <span>Display order (1 = top / first)</span>
              <input
                type="number"
                min={0}
                value={draft.sortOrder}
                onChange={(event) => update('sortOrder', Number(event.target.value) || 0)}
              />
              <small>Controls which service appears higher or lower on the website.</small>
            </label>
            <label className="na-admin-field na-admin-field-wide"><span>Card description</span><textarea rows={3} value={draft.description} onChange={(event) => update('description', event.target.value)} /></label>
            <label className="na-admin-field na-admin-field-wide"><span>Page introduction</span><textarea rows={4} value={draft.intro} onChange={(event) => update('intro', event.target.value)} /></label>
            <label className="na-admin-field na-admin-field-wide"><span>Service focus</span><textarea rows={3} value={draft.focus} onChange={(event) => update('focus', event.target.value)} /></label>
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading"><div><h2>Page colors</h2><p>Choose the service background, card surface, and accent colors.</p></div></div>
          <div className="na-admin-color-grid">
            {([['background', 'Page background'], ['surface', 'Card surface'], ['accent', 'Accent'], ['secondary', 'Secondary accent']] as const).map(([key, label]) => (
              <label className="na-admin-color-field" key={key}>
                <span><input type="color" value={draft[key]} onChange={(event) => update(key, event.target.value)} />{label}</span>
                <code>{draft[key]}</code>
              </label>
            ))}
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div><h2>Service sections</h2><p>Add as many content sections and bullet points as this service needs.</p></div>
            <button className="na-admin-button na-admin-button-secondary" type="button" onClick={() => update('sections', [...draft.sections, { title: '', description: '', points: [] }])}><Plus size={15} /> Add section</button>
          </div>
          <div className="na-admin-repeat-list">
            {draft.sections.map((section, index) => (
              <fieldset className="na-admin-repeat-item" key={`section-${index}`}>
                <legend>Section {index + 1}</legend>
                <button className="na-admin-remove-button" type="button" onClick={() => update('sections', draft.sections.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove section ${index + 1}`}><X size={16} /></button>
                <label className="na-admin-field"><span>Heading</span><input value={section.title} onChange={(event) => updateSection(index, { title: event.target.value })} /></label>
                <label className="na-admin-field"><span>Description</span><textarea rows={3} value={section.description} onChange={(event) => updateSection(index, { description: event.target.value })} /></label>
                <label className="na-admin-field"><span>Bullet points</span><textarea rows={4} value={section.points.join('\n')} onChange={(event) => updateSection(index, { points: event.target.value.split('\n') })} /><small>Write one point per line.</small></label>
              </fieldset>
            ))}
            {!draft.sections.length && <p className="na-admin-empty-hint">No content sections yet. Empty sections will not appear on the public page.</p>}
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div><h2>Process</h2><p>Optional steps shown in the service process section.</p></div>
            <button className="na-admin-button na-admin-button-secondary" type="button" onClick={() => update('process', [...draft.process, { title: '', description: '' }])}><Plus size={15} /> Add step</button>
          </div>
          <div className="na-admin-repeat-list">
            {draft.process.map((step, index) => (
              <fieldset className="na-admin-repeat-item" key={`step-${index}`}>
                <legend>Step {index + 1}</legend>
                <button className="na-admin-remove-button" type="button" onClick={() => update('process', draft.process.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove step ${index + 1}`}><X size={16} /></button>
                <label className="na-admin-field"><span>Title</span><input value={step.title} onChange={(event) => updateStep(index, { title: event.target.value })} /></label>
                <label className="na-admin-field"><span>Description</span><textarea rows={3} value={step.description} onChange={(event) => updateStep(index, { description: event.target.value })} /></label>
              </fieldset>
            ))}
            {!draft.process.length && <p className="na-admin-empty-hint">No process steps yet. This section stays hidden until you add steps.</p>}
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div><h2>Outcomes</h2><p>List measurable outcomes or deliverables for this service.</p></div>
            <button className="na-admin-button na-admin-button-secondary" type="button" onClick={() => update('outcomes', [...draft.outcomes, ''])}><Plus size={15} /> Add outcome</button>
          </div>
          <div className="na-admin-repeat-list">
            {draft.outcomes.map((outcome, index) => (
              <div className="na-admin-inline-item" key={`outcome-${index}`}>
                <label className="na-admin-field"><span>Outcome {index + 1}</span><input value={outcome} onChange={(event) => update('outcomes', draft.outcomes.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} /></label>
                <button className="na-admin-remove-button" type="button" onClick={() => update('outcomes', draft.outcomes.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove outcome ${index + 1}`}><X size={16} /></button>
              </div>
            ))}
            {!draft.outcomes.length && <p className="na-admin-empty-hint">No outcomes yet. This section stays hidden until you add outcomes.</p>}
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div><h2>Frequently asked questions</h2><p>Questions and answers appear at the bottom of the service page.</p></div>
            <button className="na-admin-button na-admin-button-secondary" type="button" onClick={() => update('faqs', [...draft.faqs, { question: '', answer: '' }])}><Plus size={15} /> Add FAQ</button>
          </div>
          <div className="na-admin-repeat-list">
            {draft.faqs.map((faq, index) => (
              <fieldset className="na-admin-repeat-item" key={`faq-${index}`}>
                <legend>Question {index + 1}</legend>
                <button className="na-admin-remove-button" type="button" onClick={() => update('faqs', draft.faqs.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove question ${index + 1}`}><X size={16} /></button>
                <label className="na-admin-field"><span>Question</span><input value={faq.question} onChange={(event) => updateFAQ(index, { question: event.target.value })} /></label>
                <label className="na-admin-field"><span>Answer</span><textarea rows={3} value={faq.answer} onChange={(event) => updateFAQ(index, { answer: event.target.value })} /></label>
              </fieldset>
            ))}
            {!draft.faqs.length && <p className="na-admin-empty-hint">No FAQs yet. This section stays hidden until you add questions.</p>}
          </div>
        </section>

        <div className="na-admin-form-footer na-admin-service-form-footer">
          <label className="na-admin-publish-toggle"><input type="checkbox" checked={draft.published} onChange={(event) => update('published', event.target.checked)} /><span>Show this service on the website (uncheck for Unpublished)</span></label>
          <div className="na-admin-save-actions" aria-live="polite">
            {message && <span className="na-admin-success"><Check size={15} />{message}</span>}
            {error && <span className="na-admin-error" role="alert">{error}</span>}
            <button className="na-admin-button na-admin-button-primary" type="submit" disabled={saving}>
              {saving ? <LoaderCircle className="na-admin-spinner" size={16} /> : <Save size={16} aria-hidden="true" />}
              {saving ? 'Saving' : 'Save service'}
            </button>
          </div>
        </div>
      </form>

    </main>
  )
}
