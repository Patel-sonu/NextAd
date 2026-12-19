'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowUp,
  Building2,
  Check,
  Clock,
  ExternalLink,
  Eye,
  Inbox,
  ListFilter,
  LoaderCircle,
  Mail,
  PencilLine,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings2,
  Trash2,
  X,
} from 'lucide-react'
import {
  DEFAULT_CONTACT_FORM_SETTINGS,
  makeFieldKey,
  type ContactCustomField,
  type ContactCustomFieldType,
  type ContactDropdownOption,
  type ContactFormSettings,
  type ContactInquiryRecord,
  type ContactInquiryStatus,
} from '@/data/contactForm'
import { todayIsoDate } from '@/data/cmsBlog'

type InquiriesTab = 'all' | 'new' | 'contacted' | 'resolved' | 'archived' | 'form-builder'

type ToastState = {
  id: number
  kind: 'success' | 'error'
  text: string
} | null

const STATUS_LABELS: Record<ContactInquiryStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  resolved: 'Resolved',
  archived: 'Archived',
}

const FIELD_TYPE_LABELS: Record<ContactCustomFieldType, string> = {
  text: 'Short Text',
  email: 'Email',
  tel: 'Phone Number',
  url: 'Website URL',
  number: 'Number',
  textarea: 'Long Text (Textarea)',
  select: 'Dropdown (Select)',
}

function formatReceivedDate(isoString: string): string {
  if (!isoString) return 'Just now'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return isoString
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function toIstDateKey(isoString?: string): string {
  if (!isoString) return ''
  const parsed = new Date(isoString)
  if (Number.isNaN(parsed.getTime())) return isoString.slice(0, 10)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
    parsed,
  )
}

export default function InquiriesAdminView({
  initialInquiries = [],
  initialFormConfig = DEFAULT_CONTACT_FORM_SETTINGS,
}: {
  initialInquiries?: ContactInquiryRecord[]
  initialFormConfig?: ContactFormSettings
}) {
  const [inquiries, setInquiries] = useState<ContactInquiryRecord[]>(initialInquiries)
  const [formConfig, setFormConfig] = useState<ContactFormSettings>(initialFormConfig)
  const [activeTab, setActiveTab] = useState<InquiriesTab>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | number | null>(
    null,
  )
  const [detailNotes, setDetailNotes] = useState('')
  const [detailStatus, setDetailStatus] = useState<ContactInquiryStatus>('new')
  const [savingInquiry, setSavingInquiry] = useState(false)
  const [savingConfig, setSavingConfig] = useState(false)

  // Dropdown option add/edit states
  const [newOptionLabel, setNewOptionLabel] = useState('')
  const [newOptionValue, setNewOptionValue] = useState('')
  const [editingOptionId, setEditingOptionId] = useState<string | null>(null)
  const [editOptionLabel, setEditOptionLabel] = useState('')
  const [editOptionValue, setEditOptionValue] = useState('')

  // Custom field add/edit states
  const [newFieldLabel, setNewFieldLabel] = useState('')
  const [newFieldType, setNewFieldType] = useState<ContactCustomFieldType>('text')
  const [newFieldPlaceholder, setNewFieldPlaceholder] = useState('')
  const [newFieldRequired, setNewFieldRequired] = useState(false)
  const [newFieldOptionsText, setNewFieldOptionsText] = useState('')
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null)
  const [editFieldDraft, setEditFieldDraft] = useState<{
    label: string
    type: ContactCustomFieldType
    placeholder: string
    required: boolean
    optionsText: string
  } | null>(null)

  const [toast, setToast] = useState<ToastState>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastSeqRef = useRef(0)
  const idSeqRef = useRef(0)

  function nextUniqueKey(prefix: string, seed: string, used: Set<string>): string {
    const slug = makeFieldKey(seed) || 'item'
    let candidate = `${prefix}-${slug}`
    while (used.has(candidate)) {
      idSeqRef.current += 1
      candidate = `${prefix}-${slug}-${idSeqRef.current}`
    }
    return candidate
  }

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

  const stats = useMemo(() => {
    const today = todayIsoDate()
    let todayCount = 0
    let fresh = 0
    let contacted = 0
    let resolved = 0
    let archived = 0

    for (const item of inquiries) {
      if (toIstDateKey(item.createdAt) === today) todayCount += 1
      if (item.status === 'new') fresh += 1
      else if (item.status === 'contacted') contacted += 1
      else if (item.status === 'resolved') resolved += 1
      else if (item.status === 'archived') archived += 1
    }

    return {
      total: inquiries.length,
      activeTotal: inquiries.length - archived,
      todayCount,
      fresh,
      contacted,
      resolved,
      archived,
    }
  }, [inquiries])

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return inquiries.filter((item) => {
      if (activeTab === 'all' && item.status === 'archived') return false
      if (
        activeTab !== 'all' &&
        activeTab !== 'form-builder' &&
        item.status !== activeTab
      ) {
        return false
      }
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.service.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      )
    })
  }, [inquiries, activeTab, searchQuery])

  const selectedInquiry = useMemo(
    () =>
      selectedInquiryId !== null
        ? inquiries.find((i) => String(i.id) === String(selectedInquiryId)) ?? null
        : null,
    [inquiries, selectedInquiryId],
  )

  function openInquiryDetail(item: ContactInquiryRecord) {
    setSelectedInquiryId(item.id)
    setDetailStatus(item.status)
    setDetailNotes(item.notes)
  }

  async function saveInquiryUpdate(
    id: string | number,
    nextStatus: ContactInquiryStatus,
    nextNotes: string,
  ) {
    setSavingInquiry(true)
    try {
      const response = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, notes: nextNotes }),
      })
      const data = (await response.json().catch(() => null)) as {
        inquiry?: ContactInquiryRecord
        error?: string
      } | null
      if (!response.ok || !data?.inquiry) {
        throw new Error(data?.error ?? 'Could not update inquiry.')
      }
      setInquiries((current) =>
        current.map((row) =>
          String(row.id) === String(id) ? data.inquiry! : row,
        ),
      )
      showToast('Inquiry status & notes saved.')
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not update inquiry.',
        'error',
      )
    } finally {
      setSavingInquiry(false)
    }
  }

  async function archiveOrRestoreInquiry(item: ContactInquiryRecord) {
    const nextStatus: ContactInquiryStatus =
      item.status === 'archived' ? 'new' : 'archived'
    await saveInquiryUpdate(item.id, nextStatus, item.notes)
    if (String(selectedInquiryId) === String(item.id)) {
      setDetailStatus(nextStatus)
    }
  }

  async function persistFormConfig(
    nextConfig: ContactFormSettings,
    successText: string,
  ) {
    setSavingConfig(true)
    try {
      const response = await fetch('/api/admin/contact-form', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextConfig),
      })
      const data = (await response.json().catch(() => null)) as {
        settings?: ContactFormSettings
        error?: string
      } | null
      if (!response.ok || !data?.settings) {
        throw new Error(data?.error ?? 'Could not save form configuration.')
      }
      setFormConfig(data.settings)
      showToast(successText)
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not save form configuration.',
        'error',
      )
    } finally {
      setSavingConfig(false)
    }
  }

  function handleAddDropdownOption(event: React.FormEvent) {
    event.preventDefault()
    const label = newOptionLabel.trim()
    const value = newOptionValue.trim() || label
    if (!label) {
      showToast('Enter a dropdown option label.', 'error')
      return
    }
    const usedOptIds = new Set(formConfig.serviceOptions.map((o) => o.id))
    const nextOption: ContactDropdownOption = {
      id: nextUniqueKey('opt', label, usedOptIds),
      label,
      value,
      active: true,
    }
    const nextConfig: ContactFormSettings = {
      ...formConfig,
      serviceOptions: [...formConfig.serviceOptions, nextOption],
    }
    setNewOptionLabel('')
    setNewOptionValue('')
    void persistFormConfig(nextConfig, `Dropdown option "${label}" added.`)
  }

  function startEditOption(opt: ContactDropdownOption) {
    setEditingOptionId(opt.id)
    setEditOptionLabel(opt.label)
    setEditOptionValue(opt.value)
  }

  function saveEditedOption(id: string) {
    const label = editOptionLabel.trim()
    const value = editOptionValue.trim() || label
    if (!label) {
      showToast('Option label cannot be empty.', 'error')
      return
    }
    const nextConfig: ContactFormSettings = {
      ...formConfig,
      serviceOptions: formConfig.serviceOptions.map((opt) =>
        opt.id === id ? { ...opt, label, value } : opt,
      ),
    }
    setEditingOptionId(null)
    void persistFormConfig(nextConfig, 'Dropdown option updated.')
  }

  function toggleOptionActive(id: string) {
    const nextConfig: ContactFormSettings = {
      ...formConfig,
      serviceOptions: formConfig.serviceOptions.map((opt) =>
        opt.id === id ? { ...opt, active: !opt.active } : opt,
      ),
    }
    void persistFormConfig(nextConfig, 'Dropdown visibility updated.')
  }

  function deleteOption(id: string) {
    const nextConfig: ContactFormSettings = {
      ...formConfig,
      serviceOptions: formConfig.serviceOptions.filter((opt) => opt.id !== id),
    }
    void persistFormConfig(nextConfig, 'Dropdown option deleted.')
  }

  function moveOption(index: number, delta: -1 | 1) {
    const target = index + delta
    if (target < 0 || target >= formConfig.serviceOptions.length) return
    const list = [...formConfig.serviceOptions]
    const [moved] = list.splice(index, 1)
    list.splice(target, 0, moved)
    const nextConfig: ContactFormSettings = {
      ...formConfig,
      serviceOptions: list,
    }
    void persistFormConfig(nextConfig, 'Dropdown order updated.')
  }

  function handleAddCustomField(event: React.FormEvent) {
    event.preventDefault()
    const label = newFieldLabel.trim()
    const name = makeFieldKey(label)
    if (!label || !name) {
      showToast('Enter a valid field label.', 'error')
      return
    }
    const parsedOptions = newFieldOptionsText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean)

    if (newFieldType === 'select' && parsedOptions.length === 0) {
      showToast('Add at least one dropdown option for this select field.', 'error')
      return
    }

    const existingNames = new Set(formConfig.customFields.map((f) => f.name))
    const uniqueName = existingNames.has(name)
      ? nextUniqueKey(name, 'extra', existingNames).replace(/-/g, '_')
      : name

    const existingFieldIds = new Set(formConfig.customFields.map((f) => f.id))
    const nextField: ContactCustomField = {
      id: nextUniqueKey('field', uniqueName, existingFieldIds),
      name: uniqueName,
      label,
      type: newFieldType,
      placeholder: newFieldPlaceholder.trim(),
      required: newFieldRequired,
      options: parsedOptions,
      active: true,
    }

    const nextConfig: ContactFormSettings = {
      ...formConfig,
      customFields: [...formConfig.customFields, nextField],
    }

    setNewFieldLabel('')
    setNewFieldType('text')
    setNewFieldPlaceholder('')
    setNewFieldRequired(false)
    setNewFieldOptionsText('')
    void persistFormConfig(nextConfig, `Added "${label}" field to Contact Form.`)
  }

  function startEditCustomField(field: ContactCustomField) {
    setEditingFieldId(field.id)
    setEditFieldDraft({
      label: field.label,
      type: field.type,
      placeholder: field.placeholder,
      required: field.required,
      optionsText: field.options.join(', '),
    })
  }

  function saveEditedCustomField(id: string) {
    if (!editFieldDraft) return
    const label = editFieldDraft.label.trim()
    if (!label) {
      showToast('Field label cannot be empty.', 'error')
      return
    }
    const options = editFieldDraft.optionsText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (editFieldDraft.type === 'select' && options.length === 0) {
      showToast('Add at least one option for dropdown fields.', 'error')
      return
    }

    const nextConfig: ContactFormSettings = {
      ...formConfig,
      customFields: formConfig.customFields.map((field) =>
        field.id === id
          ? {
              ...field,
              label,
              type: editFieldDraft.type,
              placeholder: editFieldDraft.placeholder.trim(),
              required: editFieldDraft.required,
              options,
            }
          : field,
      ),
    }
    setEditingFieldId(null)
    setEditFieldDraft(null)
    void persistFormConfig(nextConfig, 'Custom field updated.')
  }

  function toggleCustomFieldActive(id: string) {
    const nextConfig: ContactFormSettings = {
      ...formConfig,
      customFields: formConfig.customFields.map((field) =>
        field.id === id ? { ...field, active: !field.active } : field,
      ),
    }
    void persistFormConfig(nextConfig, 'Custom field visibility updated.')
  }

  function deleteCustomField(id: string) {
    const nextConfig: ContactFormSettings = {
      ...formConfig,
      customFields: formConfig.customFields.filter((field) => field.id !== id),
    }
    void persistFormConfig(nextConfig, 'Custom field removed from Contact Form.')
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

  const detailDrawer = selectedInquiry ? (
    <div
      className="na-admin-preview-backdrop"
      onClick={() => !savingInquiry && setSelectedInquiryId(null)}
    >
      <div
        className="na-admin-inquiry-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="inquiry-detail-title"
      >
        <div className="na-admin-inquiry-modal-head">
          <div>
            <p className="na-admin-eyebrow">CONTACT INQUIRY DETAILS</p>
            <h2 id="inquiry-detail-title">{selectedInquiry.name}</h2>
            <small className="na-admin-inquiry-time">
              <Clock size={13} aria-hidden="true" />
              Received {formatReceivedDate(selectedInquiry.createdAt)}
            </small>
          </div>
          <button
            type="button"
            className="na-admin-icon-button"
            aria-label="Close details"
            onClick={() => setSelectedInquiryId(null)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="na-admin-inquiry-modal-body">
          <div className="na-admin-inquiry-kv-grid">
            <div className="na-admin-inquiry-kv">
              <small>Email Address</small>
              <a href={`mailto:${selectedInquiry.email}`}>
                <Mail size={14} aria-hidden="true" />
                {selectedInquiry.email}
              </a>
            </div>
            <div className="na-admin-inquiry-kv">
              <small>Phone Number</small>
              {selectedInquiry.phone ? (
                <a href={`tel:${selectedInquiry.phone}`}>
                  <Phone size={14} aria-hidden="true" />
                  {selectedInquiry.phone}
                </a>
              ) : (
                <span>Not provided</span>
              )}
            </div>
            <div className="na-admin-inquiry-kv">
              <small>Website / Business</small>
              <span>
                <Building2 size={14} aria-hidden="true" />
                {selectedInquiry.company || 'Not provided'}
              </span>
            </div>
            <div className="na-admin-inquiry-kv">
              <small>{formConfig.serviceFieldLabel}</small>
              <strong>{selectedInquiry.service || 'Not specified'}</strong>
            </div>
          </div>

          {selectedInquiry.extraFields.length > 0 && (
            <div className="na-admin-inquiry-extra-box">
              <small className="na-admin-inquiry-section-lbl">
                Additional Form Fields
              </small>
              <div className="na-admin-inquiry-kv-grid">
                {selectedInquiry.extraFields.map((ef) => (
                  <div className="na-admin-inquiry-kv" key={`${ef.name}-${ef.label}`}>
                    <small>{ef.label}</small>
                    <strong>{ef.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="na-admin-inquiry-message-box">
            <small className="na-admin-inquiry-section-lbl">
              Client Challenge / Message
            </small>
            <p>{selectedInquiry.message}</p>
          </div>

          <div className="na-admin-editor-grid">
            <label className="na-admin-field">
              <span>Inquiry Status</span>
              <select
                value={detailStatus}
                onChange={(e) =>
                  setDetailStatus(e.target.value as ContactInquiryStatus)
                }
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="resolved">Resolved</option>
                <option value="archived">Archived</option>
              </select>
            </label>

            <label className="na-admin-field na-admin-field-wide">
              <span>Internal Follow-up Notes</span>
              <textarea
                rows={3}
                placeholder="Add call notes, follow-up date, or proposal details..."
                value={detailNotes}
                onChange={(e) => setDetailNotes(e.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="na-admin-inquiry-modal-foot">
          <button
            type="button"
            className="na-admin-button na-admin-button-secondary"
            onClick={() => setSelectedInquiryId(null)}
            disabled={savingInquiry}
          >
            Close
          </button>
          <button
            type="button"
            className="na-admin-button na-admin-button-primary"
            disabled={savingInquiry}
            onClick={() =>
              void saveInquiryUpdate(
                selectedInquiry.id,
                detailStatus,
                detailNotes,
              )
            }
          >
            {savingInquiry ? (
              <LoaderCircle className="na-admin-spinner" size={16} />
            ) : (
              <Save size={16} aria-hidden="true" />
            )}
            <span>{savingInquiry ? 'Saving...' : 'Save Status & Notes'}</span>
          </button>
        </div>
      </div>
    </div>
  ) : null

  return (
    <main className="na-admin-page">
      {toastPortal}
      {detailDrawer}

      <header className="na-admin-page-header">
        <div>
          <p className="na-admin-eyebrow">LEADS &amp; CONTACT FORM</p>
          <h1>Contact Inquiries</h1>
          <p className="na-admin-subtitle">
            View full contact form leads, track follow-up status, manage service dropdown options, and add extra fields to your contact form.
          </p>
        </div>
        <div className="na-admin-service-header-actions">
          <a
            href="/contact-us"
            target="_blank"
            rel="noreferrer"
            className="na-admin-button na-admin-button-secondary"
          >
            <ExternalLink size={15} aria-hidden="true" /> Open Contact Page
          </a>
          <button
            type="button"
            className="na-admin-button na-admin-button-primary"
            onClick={() => setActiveTab('form-builder')}
          >
            <Settings2 size={16} aria-hidden="true" /> Form &amp; Dropdowns
          </button>
        </div>
      </header>

      <section className="na-admin-stats-strip" aria-label="Inquiry statistics">
        <div className="na-admin-stat-card">
          <small>Active Inquiries</small>
          <strong>{stats.activeTotal}</strong>
        </div>
        <div className="na-admin-stat-card is-published">
          <small>Received Today</small>
          <strong>{stats.todayCount}</strong>
        </div>
        <div className="na-admin-stat-card is-unpublished">
          <small>New / Unread</small>
          <strong>{stats.fresh}</strong>
        </div>
        <div className="na-admin-stat-card">
          <small>Contacted</small>
          <strong>{stats.contacted}</strong>
        </div>
        <div className="na-admin-stat-card is-published">
          <small>Resolved</small>
          <strong>{stats.resolved}</strong>
        </div>
      </section>

      <div className="na-admin-tabs" role="tablist" aria-label="Inquiries workspace tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          className={`na-admin-tab${activeTab === 'all' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All Active <span>{stats.activeTotal}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'new'}
          className={`na-admin-tab${activeTab === 'new' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('new')}
        >
          New <span>{stats.fresh}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'contacted'}
          className={`na-admin-tab${activeTab === 'contacted' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('contacted')}
        >
          Contacted <span>{stats.contacted}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'resolved'}
          className={`na-admin-tab${activeTab === 'resolved' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('resolved')}
        >
          Resolved <span>{stats.resolved}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'archived'}
          className={`na-admin-tab${activeTab === 'archived' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('archived')}
        >
          Archived <span>{stats.archived}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'form-builder'}
          className={`na-admin-tab${activeTab === 'form-builder' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('form-builder')}
        >
          <ListFilter size={14} aria-hidden="true" />
          Dropdown &amp; Form Fields{' '}
          <span>
            {formConfig.serviceOptions.length + formConfig.customFields.length}
          </span>
        </button>
      </div>

      {activeTab === 'form-builder' ? (
        <section className="na-admin-categories-panel">
          {/* 0. WhatsApp Numbers (Contact / Inquiry vs Founder) */}
          <div className="na-admin-form na-admin-category-form">
            <div className="na-admin-form-heading">
              <div>
                <h2>WhatsApp Numbers</h2>
                <p>
                  Set separate WhatsApp numbers for website inquiries and the founder — no .env edit needed. Include country code (e.g. 919876543210).
                </p>
              </div>
              <button
                type="button"
                className="na-admin-button na-admin-button-primary"
                disabled={savingConfig}
                onClick={() =>
                  void persistFormConfig(formConfig, 'WhatsApp numbers saved.')
                }
              >
                {savingConfig ? (
                  <LoaderCircle className="na-admin-spinner" size={15} />
                ) : (
                  <Save size={15} aria-hidden="true" />
                )}
                <span>Save Numbers</span>
              </button>
            </div>

            <div className="na-admin-editor-grid">
              <label className="na-admin-field">
                <span>Contact / Inquiry WhatsApp Number</span>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="918922945148"
                  value={formConfig.whatsappNumber}
                  onChange={(e) =>
                    setFormConfig((prev) => ({
                      ...prev,
                      whatsappNumber: e.target.value,
                    }))
                  }
                />
                <small>All contact form inquiries format &amp; send to this WhatsApp number.</small>
              </label>

              <label className="na-admin-field">
                <span>Founder WhatsApp Number (optional)</span>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="919876500000 (can be different)"
                  value={formConfig.founderWhatsappNumber}
                  onChange={(e) =>
                    setFormConfig((prev) => ({
                      ...prev,
                      founderWhatsappNumber: e.target.value,
                    }))
                  }
                />
                <small>Separate direct number for the founder, independent of inquiries.</small>
              </label>
            </div>
          </div>

          {/* 1. Service Dropdown Options Manager */}
          <div className="na-admin-form na-admin-category-form">
            <div className="na-admin-form-heading">
              <div>
                <h2>Service Dropdown Options</h2>
                <p>
                  Add, edit, reorder, hide, or delete options in the contact form dropdown.
                </p>
              </div>
              <button
                type="button"
                className="na-admin-button na-admin-button-secondary"
                disabled={savingConfig}
                onClick={() =>
                  void persistFormConfig(formConfig, 'Dropdown label saved.')
                }
              >
                {savingConfig ? (
                  <LoaderCircle className="na-admin-spinner" size={15} />
                ) : (
                  <Save size={15} aria-hidden="true" />
                )}
                <span>Save Label</span>
              </button>
            </div>

            <label className="na-admin-field">
              <span>Dropdown Field Label</span>
              <input
                value={formConfig.serviceFieldLabel}
                onChange={(e) =>
                  setFormConfig((prev) => ({
                    ...prev,
                    serviceFieldLabel: e.target.value,
                  }))
                }
                placeholder="Primary Service Needed"
              />
            </label>

            <form
              className="na-admin-quick-category-box"
              onSubmit={handleAddDropdownOption}
            >
              <label className="na-admin-field">
                <span>New Option Label *</span>
                <input
                  placeholder="e.g. Branding & UI/UX Design"
                  value={newOptionLabel}
                  onChange={(e) => setNewOptionLabel(e.target.value)}
                />
              </label>

              <label className="na-admin-field">
                <span>Stored Value (optional)</span>
                <input
                  placeholder="Defaults to label"
                  value={newOptionValue}
                  onChange={(e) => setNewOptionValue(e.target.value)}
                />
              </label>

              <button
                type="submit"
                className="na-admin-button na-admin-button-primary"
                disabled={savingConfig}
              >
                <Plus size={15} aria-hidden="true" /> Add Option
              </button>
            </form>

            <div className="na-admin-category-rows">
              {formConfig.serviceOptions.map((opt, idx) => (
                <div
                  key={opt.id}
                  className={`na-admin-category-row${!opt.active ? ' is-deleted' : ''}`}
                >
                  {editingOptionId === opt.id ? (
                    <div className="na-admin-category-edit-grid">
                      <input
                        value={editOptionLabel}
                        onChange={(e) => setEditOptionLabel(e.target.value)}
                        placeholder="Option label"
                      />
                      <input
                        value={editOptionValue}
                        onChange={(e) => setEditOptionValue(e.target.value)}
                        placeholder="Stored value"
                      />
                      <div className="na-admin-category-row-actions">
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-primary"
                          onClick={() => saveEditedOption(opt.id)}
                          disabled={savingConfig}
                        >
                          <Check size={14} /> Save
                        </button>
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-secondary"
                          onClick={() => setEditingOptionId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="na-admin-category-row-info">
                        <strong>
                          {opt.label}{' '}
                          {!opt.active && (
                            <span className="na-admin-status-pill is-inactive">
                              Hidden
                            </span>
                          )}
                        </strong>
                        <small>Value: {opt.value}</small>
                      </div>

                      <div className="na-admin-category-row-actions">
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-secondary"
                          disabled={idx === 0 || savingConfig}
                          onClick={() => moveOption(idx, -1)}
                          aria-label="Move up"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-secondary"
                          disabled={
                            idx === formConfig.serviceOptions.length - 1 ||
                            savingConfig
                          }
                          onClick={() => moveOption(idx, 1)}
                          aria-label="Move down"
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-secondary"
                          onClick={() => toggleOptionActive(opt.id)}
                          disabled={savingConfig}
                        >
                          {opt.active ? 'Hide' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-secondary"
                          onClick={() => startEditOption(opt)}
                          disabled={savingConfig}
                        >
                          <PencilLine size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-danger-outline"
                          onClick={() => deleteOption(opt.id)}
                          disabled={savingConfig}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}

              {formConfig.serviceOptions.length === 0 && (
                <p className="na-admin-empty-hint">
                  No dropdown options configured. Add one above and it will appear in the Contact Form.
                </p>
              )}
            </div>
          </div>

          {/* 2. Dynamic Custom Form Fields Builder */}
          <div className="na-admin-form na-admin-category-form">
            <div className="na-admin-form-heading">
              <div>
                <h2>Extra Contact Form Fields</h2>
                <p>
                  Need another field in the Contact Form (like Monthly Budget, City, or Industry)? Add it here and it appears live on the website form.
                </p>
              </div>
            </div>

            <form
              className="na-admin-builder-add-grid"
              onSubmit={handleAddCustomField}
            >
              <label className="na-admin-field">
                <span>Field Label *</span>
                <input
                  placeholder="e.g. Monthly Budget / City"
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                />
              </label>

              <label className="na-admin-field">
                <span>Field Type</span>
                <select
                  value={newFieldType}
                  onChange={(e) =>
                    setNewFieldType(e.target.value as ContactCustomFieldType)
                  }
                >
                  {Object.entries(FIELD_TYPE_LABELS).map(([val, lbl]) => (
                    <option key={val} value={val}>
                      {lbl}
                    </option>
                  ))}
                </select>
              </label>

              <label className="na-admin-field">
                <span>Placeholder</span>
                <input
                  placeholder="e.g. ₹25,000 - ₹50,000 / mo"
                  value={newFieldPlaceholder}
                  onChange={(e) => setNewFieldPlaceholder(e.target.value)}
                />
              </label>

              {newFieldType === 'select' && (
                <label className="na-admin-field na-admin-field-wide">
                  <span>Dropdown Options (comma or new-line separated) *</span>
                  <input
                    placeholder="e.g. Under ₹25k, ₹25k–₹75k, ₹75k+"
                    value={newFieldOptionsText}
                    onChange={(e) => setNewFieldOptionsText(e.target.value)}
                  />
                </label>
              )}

              <div className="na-admin-builder-add-foot">
                <label className="na-admin-publish-toggle">
                  <input
                    type="checkbox"
                    checked={newFieldRequired}
                    onChange={(e) => setNewFieldRequired(e.target.checked)}
                  />
                  <span>Required field</span>
                </label>

                <button
                  type="submit"
                  className="na-admin-button na-admin-button-primary"
                  disabled={savingConfig}
                >
                  <Plus size={15} aria-hidden="true" /> Add Field to Form
                </button>
              </div>
            </form>

            <div className="na-admin-category-rows">
              {formConfig.customFields.map((field) => (
                <div
                  key={field.id}
                  className={`na-admin-category-row${!field.active ? ' is-deleted' : ''}`}
                >
                  {editingFieldId === field.id && editFieldDraft ? (
                    <div className="na-admin-builder-edit-grid">
                      <input
                        value={editFieldDraft.label}
                        onChange={(e) =>
                          setEditFieldDraft({
                            ...editFieldDraft,
                            label: e.target.value,
                          })
                        }
                        placeholder="Field label"
                      />
                      <select
                        value={editFieldDraft.type}
                        onChange={(e) =>
                          setEditFieldDraft({
                            ...editFieldDraft,
                            type: e.target.value as ContactCustomFieldType,
                          })
                        }
                      >
                        {Object.entries(FIELD_TYPE_LABELS).map(([val, lbl]) => (
                          <option key={val} value={val}>
                            {lbl}
                          </option>
                        ))}
                      </select>
                      <input
                        value={editFieldDraft.placeholder}
                        onChange={(e) =>
                          setEditFieldDraft({
                            ...editFieldDraft,
                            placeholder: e.target.value,
                          })
                        }
                        placeholder="Placeholder"
                      />
                      {editFieldDraft.type === 'select' && (
                        <input
                          value={editFieldDraft.optionsText}
                          onChange={(e) =>
                            setEditFieldDraft({
                              ...editFieldDraft,
                              optionsText: e.target.value,
                            })
                          }
                          placeholder="Comma-separated options"
                        />
                      )}
                      <label className="na-admin-publish-toggle">
                        <input
                          type="checkbox"
                          checked={editFieldDraft.required}
                          onChange={(e) =>
                            setEditFieldDraft({
                              ...editFieldDraft,
                              required: e.target.checked,
                            })
                          }
                        />
                        <span>Required</span>
                      </label>
                      <div className="na-admin-category-row-actions">
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-primary"
                          onClick={() => saveEditedCustomField(field.id)}
                          disabled={savingConfig}
                        >
                          <Check size={14} /> Save
                        </button>
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-secondary"
                          onClick={() => {
                            setEditingFieldId(null)
                            setEditFieldDraft(null)
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="na-admin-category-row-info">
                        <strong>
                          {field.label}{' '}
                          <span className="na-admin-role-badge is-user">
                            {FIELD_TYPE_LABELS[field.type]}
                          </span>
                          {field.required && (
                            <span className="na-admin-self-tag">Required</span>
                          )}
                          {!field.active && (
                            <span className="na-admin-status-pill is-inactive">
                              Hidden
                            </span>
                          )}
                        </strong>
                        <small>
                          Key: {field.name}
                          {field.placeholder
                            ? ` · Placeholder: "${field.placeholder}"`
                            : ''}
                          {field.type === 'select' && field.options.length > 0
                            ? ` · Options: ${field.options.join(', ')}`
                            : ''}
                        </small>
                      </div>

                      <div className="na-admin-category-row-actions">
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-secondary"
                          onClick={() => toggleCustomFieldActive(field.id)}
                          disabled={savingConfig}
                        >
                          {field.active ? 'Hide' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-secondary"
                          onClick={() => startEditCustomField(field)}
                          disabled={savingConfig}
                        >
                          <PencilLine size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-danger-outline"
                          onClick={() => deleteCustomField(field.id)}
                          disabled={savingConfig}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}

              {formConfig.customFields.length === 0 && (
                <p className="na-admin-empty-hint">
                  No extra fields added yet. Default fields (Name, Email, Phone, Website/Business, Service Dropdown, Message) are already active.
                </p>
              )}
            </div>
          </div>
        </section>
      ) : (
        <>
          <div className="na-admin-inquiry-search-bar">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search inquiries by name, email, phone, company, or service..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {filteredInquiries.length > 0 ? (
            <section className="na-admin-inquiries-list" aria-label="Submitted inquiries">
              {filteredInquiries.map((item) => (
                <article className="na-admin-inquiry-card" key={String(item.id)}>
                  <div className="na-admin-inquiry-card-top">
                    <div className="na-admin-inquiry-identity">
                      <span className="na-admin-user-avatar">
                        {(item.name || item.email).charAt(0).toUpperCase()}
                      </span>
                      <div className="na-admin-inquiry-title-wrap">
                        <div className="na-admin-user-name-line">
                          <strong>{item.name}</strong>
                          <span className={`na-admin-inquiry-badge is-${item.status}`}>
                            {STATUS_LABELS[item.status]}
                          </span>
                          {item.service && (
                            <span className="na-admin-role-badge is-admin">
                              {item.service}
                            </span>
                          )}
                        </div>
                        <small>
                          {item.email}
                          {item.phone ? ` · ${item.phone}` : ''}
                          {item.company ? ` · ${item.company}` : ''}
                        </small>
                      </div>
                    </div>

                    <div className="na-admin-inquiry-actions">
                      <span className="na-admin-inquiry-date">
                        {formatReceivedDate(item.createdAt)}
                      </span>
                      <button
                        type="button"
                        className="na-admin-button na-admin-button-secondary na-admin-page-btn"
                        onClick={() => openInquiryDetail(item)}
                      >
                        <Eye size={14} aria-hidden="true" /> View Full Detail
                      </button>
                      <button
                        type="button"
                        className="na-admin-button na-admin-button-secondary na-admin-page-btn"
                        disabled={savingInquiry}
                        onClick={() => void archiveOrRestoreInquiry(item)}
                      >
                        {item.status === 'archived' ? (
                          <>
                            <RotateCcw size={14} aria-hidden="true" /> Restore
                          </>
                        ) : (
                          <>
                            <Archive size={14} aria-hidden="true" /> Archive
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="na-admin-inquiry-snippet">{item.message}</p>

                  {item.extraFields.length > 0 && (
                    <div className="na-admin-inquiry-extra-pills">
                      {item.extraFields.map((ef) => (
                        <span key={`${item.id}-${ef.name}`}>
                          <strong>{ef.label}:</strong> {ef.value}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </section>
          ) : (
            <section className="na-admin-services-empty">
              <div className="na-admin-welcome-icon">
                <Inbox size={19} aria-hidden="true" />
              </div>
              <div>
                <h2>No inquiries in this view</h2>
                <p>
                  {searchQuery
                    ? 'Try clearing your search filter.'
                    : 'New submissions from the website Contact Form will appear here automatically.'}
                </p>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  )
}
