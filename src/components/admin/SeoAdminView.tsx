'use client'

import { useMemo, useState } from 'react'
import {
  Check,
  ExternalLink,
  LoaderCircle,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
} from 'lucide-react'
import {
  normalizeSeoPath,
  normalizeSeoSlug,
  type PageSeoMap,
} from '@/data/pageSeo'

export interface SeoAdminPageItem {
  path: string
  label: string
  group: string
  defaultTitle: string
  defaultDescription: string
  custom?: boolean
}

export default function SeoAdminView({
  pages: initialPages,
  initialEntries,
}: {
  pages: SeoAdminPageItem[]
  initialEntries: PageSeoMap
}) {
  const [entries, setEntries] = useState<PageSeoMap>(initialEntries)
  const [customPaths, setCustomPaths] = useState<string[]>(() => {
    const known = new Set(initialPages.map((p) => normalizeSeoPath(p.path)))
    return Object.keys(initialEntries).filter((p) => !known.has(normalizeSeoPath(p)))
  })
  const [selectedPath, setSelectedPath] = useState<string>(
    initialPages[0]?.path ?? '/',
  )
  const [query, setQuery] = useState('')
  const [newPathInput, setNewPathInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const allPages = useMemo<SeoAdminPageItem[]>(() => {
    const extras: SeoAdminPageItem[] = customPaths.map((path) => ({
      path,
      label: path,
      group: 'Custom Pages',
      defaultTitle: 'NextAd — Grow Beyond Limits',
      defaultDescription:
        'Digital marketing agency in Indore offering SEO, Google Ads, Meta Ads, social media, and lead generation.',
      custom: true,
    }))
    return [...initialPages, ...extras]
  }, [initialPages, customPaths])

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return allPages
    return allPages.filter(
      (page) =>
        page.label.toLowerCase().includes(q) ||
        page.path.toLowerCase().includes(q) ||
        page.group.toLowerCase().includes(q) ||
        (entries[page.path]?.slug ?? '').toLowerCase().includes(q),
    )
  }, [allPages, query, entries])

  const groupedPages = useMemo(() => {
    const map = new Map<string, SeoAdminPageItem[]>()
    for (const page of filteredPages) {
      const list = map.get(page.group) ?? []
      list.push(page)
      map.set(page.group, list)
    }
    return Array.from(map.entries())
  }, [filteredPages])

  const activePage =
    allPages.find((p) => p.path === selectedPath) ?? allPages[0] ?? null
  const activeOverride = activePage ? entries[activePage.path] : undefined
  const activeSlug = activeOverride?.slug ?? ''
  const activeTitle = activeOverride?.metaTitle ?? ''
  const activeDescription = activeOverride?.metaDescription ?? ''

  const effectivePreviewPath = activePage
    ? normalizeSeoSlug(activeSlug) || activePage.path
    : '/'
  const previewTitle = activePage
    ? activeTitle.trim() ||
      (activePage.defaultTitle.toLowerCase().includes('nextad')
        ? activePage.defaultTitle
        : `${activePage.defaultTitle} | NextAd`)
    : 'NextAd'
  const previewDescription = activePage
    ? activeDescription.trim() || activePage.defaultDescription
    : ''

  function updateField(
    path: string,
    field: 'slug' | 'metaTitle' | 'metaDescription',
    value: string,
  ) {
    setMessage('')
    setError('')
    setEntries((prev) => {
      const current = prev[path] ?? {
        slug: '',
        metaTitle: '',
        metaDescription: '',
      }
      const next = { ...current, [field]: value }
      if (
        !next.slug.trim() &&
        !next.metaTitle.trim() &&
        !next.metaDescription.trim()
      ) {
        const copy = { ...prev }
        delete copy[path]
        return copy
      }
      return { ...prev, [path]: next }
    })
  }

  function clearOverride(path: string) {
    setMessage('')
    setError('')
    setEntries((prev) => {
      const copy = { ...prev }
      delete copy[path]
      return copy
    })
  }

  function addCustomPage() {
    const normalized = normalizeSeoPath(newPathInput)
    if (!normalized) return
    if (!allPages.some((p) => p.path === normalized)) {
      setCustomPaths((prev) => [...prev, normalized])
    }
    setSelectedPath(normalized)
    setNewPathInput('')
    setQuery('')
  }

  function removeCustomPage(path: string) {
    setCustomPaths((prev) => prev.filter((p) => p !== path))
    clearOverride(path)
    if (selectedPath === path) {
      setSelectedPath(initialPages[0]?.path ?? '/')
    }
  }

  async function handleSave() {
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch('/api/admin/seo', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries }),
      })

      const result = (await response.json().catch(() => null)) as {
        entries?: PageSeoMap
        error?: string
        message?: string
      } | null

      if (!response.ok) {
        throw new Error(result?.error ?? 'Could not save SEO metadata.')
      }

      if (result?.entries) {
        setEntries(result.entries)
      }

      setMessage(result?.message ?? 'SEO metadata saved.')
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Could not save SEO metadata.',
      )
    } finally {
      setSaving(false)
    }
  }

  const overrideCount = Object.values(entries).filter(
    (item) =>
      item.slug?.trim() ||
      item.metaTitle?.trim() ||
      item.metaDescription?.trim(),
  ).length

  return (
    <main className="na-admin-page">
      <header className="na-admin-page-header">
        <div>
          <p className="na-admin-eyebrow">SEARCH &amp; CRAWLER SEO</p>
          <h1>SEO Metadata</h1>
          <p className="na-admin-subtitle">
            Set Slug (canonical URL), Meta Title, and Meta Description per page.
            These are <strong>not visible on the page body</strong> — they are
            placed in HTML <code>&lt;head&gt;</code> for Google, AI search, and
            social crawlers.
          </p>
        </div>
        <div className="na-admin-service-header-actions">
          {activePage && (
            <a
              className="na-admin-button na-admin-button-secondary"
              href={activePage.path}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open page <ExternalLink size={15} aria-hidden="true" />
            </a>
          )}
          <button
            className="na-admin-button na-admin-button-primary"
            type="button"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (
              <LoaderCircle className="na-admin-spinner" size={16} />
            ) : (
              <Save size={16} aria-hidden="true" />
            )}
            {saving ? 'Saving' : 'Save all changes'}
          </button>
        </div>
      </header>

      {(message || error) && (
        <div
          aria-live="polite"
          style={{
            maxWidth: 1080,
            margin: '0 auto 16px',
            padding: '12px 16px',
            borderRadius: 8,
            border: `1px solid ${error ? '#f1b8bc' : '#b7e4c7'}`,
            background: error ? '#fff5f5' : '#f2fbf6',
          }}
        >
          {message && (
            <span className="na-admin-success" style={{ fontSize: 13 }}>
              <Check size={15} aria-hidden="true" /> {message}
            </span>
          )}
          {error && (
            <span className="na-admin-error" style={{ fontSize: 13 }}>
              {error}
            </span>
          )}
        </div>
      )}

      <div className="na-admin-seo-grid">
        {/* Left: Page List */}
        <aside
          aria-label="Website pages"
          style={{
            border: '1px solid var(--na-line)',
            borderRadius: 10,
            background: '#fff',
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: 12, borderBottom: '1px solid var(--na-line)' }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={15}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--na-muted)',
                }}
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter pages..."
                aria-label="Filter pages"
                style={{
                  width: '100%',
                  height: 36,
                  padding: '0 10px 0 32px',
                  border: '1px solid #cfd7e3',
                  borderRadius: 7,
                  fontSize: 13,
                  color: 'var(--na-ink)',
                }}
              />
            </div>
            <p
              style={{
                margin: '8px 2px 0',
                fontSize: 11,
                color: 'var(--na-muted)',
              }}
            >
              {allPages.length} pages · {overrideCount} custom overrides
            </p>
          </div>

          <div style={{ maxHeight: 540, overflowY: 'auto', padding: 8 }}>
            {groupedPages.map(([groupName, groupItems]) => (
              <div key={groupName} style={{ marginBottom: 10 }}>
                <p
                  style={{
                    margin: '6px 8px 4px',
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--na-muted)',
                  }}
                >
                  {groupName}
                </p>
                <div style={{ display: 'grid', gap: 2 }}>
                  {groupItems.map((page) => {
                    const isActive = activePage?.path === page.path
                    const hasCustom = Boolean(
                      entries[page.path]?.slug?.trim() ||
                        entries[page.path]?.metaTitle?.trim() ||
                        entries[page.path]?.metaDescription?.trim(),
                    )
                    return (
                      <button
                        key={page.path}
                        type="button"
                        onClick={() => setSelectedPath(page.path)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          width: '100%',
                          padding: '9px 10px',
                          borderRadius: 7,
                          border: 0,
                          textAlign: 'left',
                          cursor: 'pointer',
                          background: isActive ? '#071b3a' : 'transparent',
                          color: isActive ? '#fff' : 'var(--na-ink)',
                        }}
                      >
                        <span style={{ minWidth: 0 }}>
                          <strong
                            style={{
                              display: 'block',
                              fontSize: 12.5,
                              fontWeight: 600,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {page.label}
                          </strong>
                          <small
                            style={{
                              display: 'block',
                              fontSize: 10.5,
                              color: isActive ? '#aab8cf' : 'var(--na-muted)',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {page.path}
                          </small>
                        </span>
                        {hasCustom && (
                          <span
                            title="Custom SEO tags set"
                            style={{
                              flex: '0 0 auto',
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              background: isActive ? '#ff9b00' : '#18794e',
                            }}
                          />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              padding: 10,
              borderTop: '1px solid var(--na-line)',
              display: 'flex',
              gap: 6,
            }}
          >
            <input
              type="text"
              value={newPathInput}
              onChange={(event) => setNewPathInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  addCustomPage()
                }
              }}
              placeholder="/custom-path"
              aria-label="Add custom page path"
              style={{
                flex: 1,
                minWidth: 0,
                height: 34,
                padding: '0 10px',
                border: '1px solid #cfd7e3',
                borderRadius: 6,
                fontSize: 12,
                color: 'var(--na-ink)',
              }}
            />
            <button
              type="button"
              onClick={addCustomPage}
              className="na-admin-button na-admin-button-secondary"
              style={{ minHeight: 34, padding: '0 10px' }}
              title="Add custom page path"
            >
              <Plus size={14} aria-hidden="true" />
            </button>
          </div>
        </aside>

        {/* Right: Active Page Meta Editor */}
        {activePage && (
          <section className="na-admin-form" style={{ margin: 0 }}>
            <div className="na-admin-form-heading">
              <div>
                <h2>{activePage.label}</h2>
                <p>
                  Route: <code>{activePage.path}</code> · Leave any field blank
                  to keep its default value.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                {(activeSlug || activeTitle || activeDescription) && (
                  <button
                    type="button"
                    className="na-admin-button na-admin-button-secondary"
                    style={{ minHeight: 36, padding: '0 12px', fontSize: 12 }}
                    onClick={() => clearOverride(activePage.path)}
                  >
                    <RotateCcw size={14} aria-hidden="true" /> Reset
                  </button>
                )}
                {activePage.custom && (
                  <button
                    type="button"
                    className="na-admin-button na-admin-button-secondary"
                    style={{
                      minHeight: 36,
                      padding: '0 12px',
                      fontSize: 12,
                      color: '#bd2429',
                    }}
                    onClick={() => removeCustomPage(activePage.path)}
                  >
                    <Trash2 size={14} aria-hidden="true" /> Remove
                  </button>
                )}
              </div>
            </div>

            <label className="na-admin-field">
              <span>
                Slug (Canonical URL){' '}
                <small style={{ marginLeft: 8, fontWeight: 500 }}>
                  (default: <code>{activePage.path}</code>)
                </small>
              </span>
              <input
                type="text"
                maxLength={180}
                value={activeSlug}
                onChange={(event) =>
                  updateField(activePage.path, 'slug', event.target.value)
                }
                onBlur={(event) => {
                  const clean = normalizeSeoSlug(event.target.value)
                  if (clean !== event.target.value) {
                    updateField(activePage.path, 'slug', clean)
                  }
                }}
                placeholder={activePage.path}
                disabled={saving}
              />
              <small>
                Rendered in <code>&lt;link rel=&quot;canonical&quot;&gt;</code>{' '}
                and <code>og:url</code>. Automatically normalized (lowercase,
                hyphenated, leading slash). Reserved paths like{' '}
                <code>/admin</code> and <code>/api</code> are blocked.
              </small>
            </label>

            <label className="na-admin-field">
              <span>
                Meta Title{' '}
                <small style={{ marginLeft: 8, fontWeight: 500 }}>
                  ({activeTitle.trim().length} / 180 chars · SEO best: 50–60)
                </small>
              </span>
              <input
                type="text"
                maxLength={180}
                value={activeTitle}
                onChange={(event) =>
                  updateField(activePage.path, 'metaTitle', event.target.value)
                }
                placeholder={activePage.defaultTitle}
                disabled={saving}
              />
              <small>
                Rendered in <code>&lt;title&gt;</code>,{' '}
                <code>og:title</code>, and <code>twitter:title</code>. Not shown
                on the page body.
              </small>
            </label>

            <label className="na-admin-field">
              <span>
                Meta Description{' '}
                <small style={{ marginLeft: 8, fontWeight: 500 }}>
                  ({activeDescription.trim().length} / 320 chars · SEO best:
                  120–160)
                </small>
              </span>
              <textarea
                rows={4}
                maxLength={320}
                value={activeDescription}
                onChange={(event) =>
                  updateField(
                    activePage.path,
                    'metaDescription',
                    event.target.value,
                  )
                }
                placeholder={activePage.defaultDescription}
                disabled={saving}
              />
              <small>
                Rendered in <code>&lt;meta name=&quot;description&quot;&gt;</code>,{' '}
                <code>og:description</code>, and{' '}
                <code>twitter:description</code>. Not shown on the page body.
              </small>
            </label>

            <section
              aria-label="Crawler and search result preview"
              style={{
                padding: '16px 18px',
                borderRadius: 10,
                border: '1px solid var(--na-line)',
                background: 'var(--na-paper)',
              }}
            >
              <p
                style={{
                  margin: '0 0 8px',
                  color: 'var(--na-muted)',
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                Crawler &amp; Search Result Preview
              </p>
              <p
                style={{
                  margin: 0,
                  color: '#1a0dab',
                  fontSize: 18,
                  fontWeight: 600,
                  lineHeight: 1.3,
                }}
              >
                {previewTitle}
              </p>
              <p
                style={{
                  margin: '3px 0 6px',
                  color: '#18794e',
                  fontSize: 12,
                }}
              >
                https://nextad.in
                {effectivePreviewPath === '/' ? '' : effectivePreviewPath}
              </p>
              <p
                style={{
                  margin: 0,
                  color: '#475569',
                  fontSize: 13,
                  lineHeight: 1.5,
                }}
              >
                {previewDescription}
              </p>
            </section>

            <div className="na-admin-form-footer">
              <small style={{ color: 'var(--na-muted)', fontSize: 12 }}>
                Applies to HTML <code>&lt;head&gt;</code> tags only — page
                design stays unchanged.
              </small>
              <button
                className="na-admin-button na-admin-button-primary"
                type="button"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <LoaderCircle className="na-admin-spinner" size={16} />
                ) : (
                  <Save size={16} aria-hidden="true" />
                )}
                {saving ? 'Saving' : 'Save all changes'}
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
