'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ExternalLink,
  ImagePlus,
  KeyRound,
  LoaderCircle,
  PencilLine,
  Plus,
  Save,
  ShieldCheck,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from 'lucide-react'
import { isDisplayableImage } from '@/data/cmsBlog'
import type { AdminUserRecord } from '@/src/lib/authors'
import { uploadAvatarImageToMedia } from '@/src/components/admin/imageUpload'

type UsersTab = 'all' | 'admin' | 'user' | 'inactive'

type ToastState = {
  id: number
  kind: 'success' | 'error'
  text: string
} | null

type UserDraft = {
  name: string
  email: string
  password: string
  role: 'admin' | 'user'
  active: boolean
  designation: string
  avatar: string
  bio: string
  linkedin: string
  instagram: string
  facebook: string
}

const emptyDraft: UserDraft = {
  name: '',
  email: '',
  password: '',
  role: 'user',
  active: true,
  designation: '',
  avatar: '',
  bio: '',
  linkedin: '',
  instagram: '',
  facebook: '',
}

export default function UsersAdminView({
  initialUsers = [],
  currentUserId,
}: {
  initialUsers?: AdminUserRecord[]
  currentUserId?: string
}) {
  const [users, setUsers] = useState<AdminUserRecord[]>(initialUsers)
  const [activeTab, setActiveTab] = useState<UsersTab>('all')
  const [editing, setEditing] = useState(false)
  const [selectedId, setSelectedId] = useState<string | number | null>(null)
  const [draft, setDraft] = useState<UserDraft>(emptyDraft)
  const [loading, setLoading] = useState(initialUsers.length === 0)
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [togglingId, setTogglingId] = useState<string | number | null>(null)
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
    if (initialUsers.length > 0) return
    const controller = new AbortController()
    void fetch('/api/admin/users', {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error('Could not load users.')
        return res.json() as Promise<{ users?: AdminUserRecord[] }>
      })
      .then((data) => {
        if (!controller.signal.aborted && Array.isArray(data.users)) {
          setUsers(data.users)
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Could not load users.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [initialUsers.length])

  const stats = useMemo(() => {
    let active = 0
    let inactive = 0
    let admins = 0
    let standardUsers = 0
    for (const u of users) {
      if (u.active) active += 1
      else inactive += 1
      if (u.role === 'admin') admins += 1
      else standardUsers += 1
    }
    return {
      total: users.length,
      active,
      inactive,
      admins,
      standardUsers,
    }
  }, [users])

  const filteredUsers = useMemo(() => {
    if (activeTab === 'admin') return users.filter((u) => u.role === 'admin')
    if (activeTab === 'user') return users.filter((u) => u.role === 'user')
    if (activeTab === 'inactive') return users.filter((u) => !u.active)
    return users
  }, [users, activeTab])

  function startCreate() {
    setEditing(true)
    setSelectedId(null)
    setDraft({ ...emptyDraft })
    setError('')
  }

  function startEdit(user: AdminUserRecord) {
    setEditing(true)
    setSelectedId(user.id)
    setDraft({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      active: user.active,
      designation: user.designation ?? '',
      avatar: user.avatar ?? '',
      bio: user.bio ?? '',
      linkedin: user.linkedin ?? '',
      instagram: user.instagram ?? '',
      facebook: user.facebook ?? '',
    })
    setError('')
  }

  function backToList() {
    setEditing(false)
    setSelectedId(null)
    setDraft({ ...emptyDraft })
    setError('')
  }

  async function handleAvatarPick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setUploadingAvatar(true)
    setError('')
    try {
      const nextUrl = await uploadAvatarImageToMedia(
        file,
        draft.name || draft.email || 'User profile photo',
      )
      setDraft((prev) => ({ ...prev, avatar: nextUrl }))
      showToast('Profile photo uploaded to Supabase Storage.')
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not upload profile photo.'
      setError(msg)
      showToast(msg, 'error')
    } finally {
      setUploadingAvatar(false)
    }
  }

  async function saveUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft.email.trim()) {
      setError('Email address is required.')
      return
    }
    if (selectedId === null && draft.password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const response = await fetch(
        selectedId === null
          ? '/api/admin/users'
          : `/api/admin/users/${selectedId}`,
        {
          method: selectedId === null ? 'POST' : 'PATCH',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(draft),
        },
      )

      const data = (await response.json().catch(() => null)) as {
        user?: AdminUserRecord
        error?: string
        message?: string
      } | null

      if (!response.ok || !data?.user) {
        throw new Error(data?.error ?? 'Could not save user.')
      }

      const saved = data.user
      setUsers((current) => [
        saved,
        ...current.filter((item) => item.id !== saved.id),
      ])
      showToast(
        data.message ??
          (selectedId === null
            ? 'User created with public profile.'
            : 'User updated.'),
      )
      backToList()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save user.'
      setError(msg)
      showToast(msg, 'error')
    } finally {
      setSaving(false)
    }
  }

  async function toggleActiveStatus(user: AdminUserRecord) {
    setTogglingId(user.id)
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !user.active }),
      })

      const data = (await response.json().catch(() => null)) as {
        user?: AdminUserRecord
        error?: string
      } | null

      if (!response.ok || !data?.user) {
        throw new Error(data?.error ?? 'Could not update status.')
      }

      setUsers((current) =>
        current.map((item) => (item.id === user.id ? data.user! : item)),
      )
      showToast(
        `${data.user.email} is now ${data.user.active ? 'Active' : 'Inactive'}.`,
      )
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not update status.',
        'error',
      )
    } finally {
      setTogglingId(null)
    }
  }

  const toastPortal = toast ? (
    <div
      className={`na-admin-toast ${toast.kind === 'error' ? 'is-error' : 'is-success'}`}
      role="status"
      aria-live="polite"
    >
      <span className="na-admin-toast-icon">
        {toast.kind === 'error' ? (
          <AlertTriangle size={16} />
        ) : (
          <Check size={16} />
        )}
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

  if (editing) {
    const currentEditing =
      selectedId !== null
        ? users.find((u) => String(u.id) === String(selectedId)) ?? null
        : null

    return (
      <main className="na-admin-page">
        {toastPortal}

        <header className="na-admin-page-header">
          <div>
            <button
              className="na-admin-back-button"
              type="button"
              onClick={backToList}
            >
              <ArrowLeft size={15} aria-hidden="true" /> All users
            </button>
            <p className="na-admin-eyebrow">USER &amp; AUTHOR PROFILE</p>
            <h1>{selectedId === null ? 'Create new user' : draft.name || draft.email}</h1>
            <p className="na-admin-subtitle">
              Add account credentials, role permissions, profile photo, bio, and social links shown on published blog posts.
            </p>
          </div>
          {currentEditing?.profileSlug && (
            <a
              href={`/author/${currentEditing.profileSlug}`}
              target="_blank"
              rel="noreferrer"
              className="na-admin-button na-admin-button-secondary"
            >
              <ExternalLink size={15} aria-hidden="true" /> View public profile
            </a>
          )}
        </header>

        <form
          className="na-admin-form na-admin-service-form"
          onSubmit={saveUser}
        >
          <section className="na-admin-editor-section">
            <div className="na-admin-form-heading">
              <div>
                <h2>Account details &amp; permissions</h2>
                <p>
                  Choose role (<strong>admin</strong> or <strong>user</strong>) and active status.
                </p>
              </div>
            </div>

            <div className="na-admin-editor-grid">
              <label className="na-admin-field">
                <span>Full name</span>
                <input
                  placeholder="Enter full name"
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </label>

              <label className="na-admin-field">
                <span>Email address</span>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={draft.email}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, email: e.target.value }))
                  }
                />
              </label>

              <label className="na-admin-field">
                <span>
                  {selectedId === null
                    ? 'Password (will be hashed)'
                    : 'New password (optional)'}
                </span>
                <input
                  type="password"
                  required={selectedId === null}
                  minLength={selectedId === null ? 6 : undefined}
                  placeholder={
                    selectedId === null
                      ? 'Minimum 6 characters'
                      : 'Leave blank to keep existing password'
                  }
                  value={draft.password}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, password: e.target.value }))
                  }
                />
                <small>
                  Stored securely as a salted cryptographic hash (never plain text).
                </small>
              </label>

              <label className="na-admin-field">
                <span>Role</span>
                <select
                  value={draft.role}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      role: e.target.value === 'admin' ? 'admin' : 'user',
                    }))
                  }
                >
                  <option value="admin">Admin (Full admin panel access)</option>
                  <option value="user">User (Author profile only, no admin access)</option>
                </select>
                <small>
                  Users with the <strong>user</strong> role can still be selected as blog authors.
                </small>
              </label>
            </div>
          </section>

          <section className="na-admin-editor-section">
            <div className="na-admin-form-heading">
              <div>
                <h2>Author Profile &amp; Photo</h2>
                <p>
                  Shown at the bottom of published blogs and on the open public author profile page.
                </p>
              </div>
              <label className="na-admin-button na-admin-button-secondary">
                {uploadingAvatar ? (
                  <LoaderCircle className="na-admin-spinner" size={16} />
                ) : (
                  <ImagePlus size={16} aria-hidden="true" />
                )}
                <span>{uploadingAvatar ? 'Uploading...' : 'Upload profile photo'}</span>
                <input
                  type="file"
                  accept="image/*,.webp"
                  hidden
                  onChange={(e) => void handleAvatarPick(e)}
                />
              </label>
            </div>

            <div className="na-admin-photo-editor">
              <div className="na-admin-avatar-preview-box">
                {isDisplayableImage(draft.avatar) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={draft.avatar}
                    alt={draft.name || 'Author profile photo'}
                  />
                ) : (
                  <span>No photo</span>
                )}
              </div>

              <div className="na-admin-photo-controls">
                <label className="na-admin-field">
                  <span>Profile photo URL (WebP / Supabase Storage)</span>
                  <input
                    placeholder="Upload a photo or paste an image URL..."
                    value={draft.avatar}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, avatar: e.target.value }))
                    }
                  />
                  <small>
                    Supports WebP, PNG, JPG. Uploaded photos are cropped to square WebP automatically.
                  </small>
                </label>
              </div>
            </div>

            <div className="na-admin-editor-grid">
              <label className="na-admin-field na-admin-field-wide">
                <span>Role / Designation</span>
                <input
                  placeholder="e.g. Growth Marketing Strategist"
                  value={draft.designation}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, designation: e.target.value }))
                  }
                />
              </label>

              <label className="na-admin-field na-admin-field-wide">
                <span>About him / Bio</span>
                <textarea
                  rows={4}
                  placeholder="Write a short bio about this author, their expertise, and background..."
                  value={draft.bio}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, bio: e.target.value }))
                  }
                />
              </label>
            </div>
          </section>

          <section className="na-admin-editor-section">
            <div className="na-admin-form-heading">
              <div>
                <h2>Social Profiles</h2>
                <p>Public social media links displayed on the author profile card &amp; profile page.</p>
              </div>
            </div>

            <div className="na-admin-editor-grid">
              <label className="na-admin-field">
                <span>LinkedIn URL</span>
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                  value={draft.linkedin}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, linkedin: e.target.value }))
                  }
                />
              </label>

              <label className="na-admin-field">
                <span>Instagram URL</span>
                <input
                  type="url"
                  placeholder="https://instagram.com/username"
                  value={draft.instagram}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, instagram: e.target.value }))
                  }
                />
              </label>

              <label className="na-admin-field na-admin-field-wide">
                <span>Facebook URL</span>
                <input
                  type="url"
                  placeholder="https://facebook.com/username"
                  value={draft.facebook}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, facebook: e.target.value }))
                  }
                />
              </label>
            </div>
          </section>

          <div className="na-admin-form-footer na-admin-service-form-footer">
            <label className="na-admin-publish-toggle">
              <input
                type="checkbox"
                checked={draft.active}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, active: e.target.checked }))
                }
              />
              <span>
                Active account ({draft.active ? 'Active' : 'Inactive'})
              </span>
            </label>

            <div className="na-admin-save-actions" aria-live="polite">
              {error && (
                <span className="na-admin-error" role="alert">
                  {error}
                </span>
              )}
              <button
                type="button"
                className="na-admin-button na-admin-button-secondary"
                onClick={backToList}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="na-admin-button na-admin-button-primary"
                disabled={saving}
              >
                {saving ? (
                  <LoaderCircle className="na-admin-spinner" size={16} />
                ) : (
                  <Save size={16} aria-hidden="true" />
                )}
                {saving
                  ? 'Saving'
                  : selectedId === null
                    ? 'Create user'
                    : 'Save changes'}
              </button>
            </div>
          </div>
        </form>
      </main>
    )
  }

  return (
    <main className="na-admin-page">
      {toastPortal}

      <header className="na-admin-page-header">
        <div>
          <p className="na-admin-eyebrow">SECURITY &amp; AUTHOR PROFILES</p>
          <h1>Users</h1>
          <p className="na-admin-subtitle">
            Create users with hashed passwords, assign roles, manage active status, and set up their public author profiles.
          </p>
        </div>
        <button
          type="button"
          className="na-admin-button na-admin-button-primary"
          onClick={startCreate}
        >
          <UserPlus size={17} aria-hidden="true" /> Create new user
        </button>
      </header>

      <section className="na-admin-stats-strip" aria-label="User statistics">
        <div className="na-admin-stat-card">
          <small>Total Users</small>
          <strong>{stats.total}</strong>
        </div>
        <div className="na-admin-stat-card is-published">
          <small>Active</small>
          <strong>{stats.active}</strong>
        </div>
        <div className="na-admin-stat-card is-deleted">
          <small>Inactive</small>
          <strong>{stats.inactive}</strong>
        </div>
        <div className="na-admin-stat-card">
          <small>Admin Role</small>
          <strong>{stats.admins}</strong>
        </div>
        <div className="na-admin-stat-card">
          <small>User Role</small>
          <strong>{stats.standardUsers}</strong>
        </div>
      </section>

      <div className="na-admin-tabs" role="tablist" aria-label="Filter users">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          className={`na-admin-tab${activeTab === 'all' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All Users <span>{stats.total}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'admin'}
          className={`na-admin-tab${activeTab === 'admin' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('admin')}
        >
          Admins <span>{stats.admins}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'user'}
          className={`na-admin-tab${activeTab === 'user' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('user')}
        >
          Users <span>{stats.standardUsers}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inactive'}
          className={`na-admin-tab${activeTab === 'inactive' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('inactive')}
        >
          Inactive <span>{stats.inactive}</span>
        </button>
      </div>

      {error && (
        <p className="na-admin-error na-admin-list-message" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <div className="na-admin-service-loading">
          <LoaderCircle className="na-admin-spinner" size={20} /> Loading users
        </div>
      ) : filteredUsers.length ? (
        <section className="na-admin-users-list" aria-label="Registered users">
          {filteredUsers.map((user) => {
            const isSelf =
              currentUserId !== undefined &&
              String(user.id) === String(currentUserId)
            const isBusy = togglingId === user.id
            const hasAvatar = isDisplayableImage(user.avatar)
            return (
              <article className="na-admin-user-row" key={user.id}>
                <div className="na-admin-user-identity">
                  <span className="na-admin-user-avatar">
                    {hasAvatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.avatar} alt={user.name || user.email} />
                    ) : (
                      (user.name || user.email).charAt(0).toUpperCase()
                    )}
                  </span>
                  <div className="na-admin-user-meta">
                    <div className="na-admin-user-name-line">
                      <strong>{user.name || user.email}</strong>
                      <span
                        className={`na-admin-role-badge ${
                          user.role === 'admin' ? 'is-admin' : 'is-user'
                        }`}
                      >
                        {user.role === 'admin' ? (
                          <ShieldCheck size={12} aria-hidden="true" />
                        ) : (
                          <KeyRound size={12} aria-hidden="true" />
                        )}
                        {user.role}
                      </span>
                      <span
                        className={`na-admin-status-pill ${
                          user.active ? 'is-active' : 'is-inactive'
                        }`}
                      >
                        {user.active ? 'Active' : 'Inactive'}
                      </span>
                      {isSelf && <span className="na-admin-self-tag">You</span>}
                    </div>
                    <small>
                      {user.email}
                      {user.designation ? ` · ${user.designation}` : ''}
                    </small>
                  </div>
                </div>

                <div className="na-admin-user-actions">
                  {user.profileSlug && (
                    <a
                      href={`/author/${user.profileSlug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="na-admin-button na-admin-button-secondary na-admin-page-btn"
                    >
                      <ExternalLink size={14} aria-hidden="true" /> Profile
                    </a>
                  )}

                  <button
                    type="button"
                    disabled={isBusy || isSelf}
                    title={
                      isSelf
                        ? 'Cannot deactivate your own current session'
                        : user.active
                          ? 'Set Inactive'
                          : 'Set Active'
                    }
                    className={`na-admin-toggle-btn ${
                      user.active ? 'is-active' : 'is-inactive'
                    }`}
                    onClick={() => void toggleActiveStatus(user)}
                  >
                    {isBusy ? (
                      <LoaderCircle className="na-admin-spinner" size={14} />
                    ) : user.active ? (
                      <UserCheck size={14} aria-hidden="true" />
                    ) : (
                      <UserX size={14} aria-hidden="true" />
                    )}
                    <span>{user.active ? 'Active' : 'Inactive'}</span>
                  </button>

                  <button
                    type="button"
                    className="na-admin-button na-admin-button-secondary na-admin-page-btn"
                    onClick={() => startEdit(user)}
                  >
                    <PencilLine size={14} aria-hidden="true" /> Edit
                  </button>
                </div>
              </article>
            )
          })}
        </section>
      ) : (
        <section className="na-admin-services-empty">
          <div className="na-admin-welcome-icon">
            <Plus size={19} aria-hidden="true" />
          </div>
          <div>
            <h2>No users in this view</h2>
            <p>Create a new user or switch tabs to see all accounts.</p>
          </div>
        </section>
      )}
    </main>
  )
}
