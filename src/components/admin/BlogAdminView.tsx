'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpRight,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  FolderPlus,
  ImagePlus,
  LoaderCircle,
  PencilLine,
  Plus,
  RotateCcw,
  Save,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import CMSBlogPostPage, { type BlogPreviewField } from '@/components/sections/CMSBlogPostPage'
import {
  datetimeLocalInputToIso,
  formatScheduledDateTime,
  groupActiveCategories,
  isDisplayableImage,
  isoToDatetimeLocalInput,
  makeBlogSlug,
  parseCMSBlogPost,
  sortBlogsByLatest,
  todayIsoDate,
  toCMSBlogInput,
  toFrontendBlogPost,
  type BlogCategoryGroupItem,
  type BlogStatsResponse,
  type CMSBlogCategory,
  type CMSBlogFAQ,
  type CMSBlogPost,
  type CMSBlogPostInput,
  type CMSBlogSection,
} from '@/data/cmsBlog'
import {
  blogCategoryGroups as fallbackGroups,
  posts as defaultPosts,
  type BlogAuthorProfile,
} from '@/data/posts'
import type { AdminUserRecord } from '@/src/lib/authors'
import { uploadAvatarImageToMedia, uploadBlogImageToMedia } from './imageUpload'

type AdminTab = 'published' | 'scheduled' | 'unpublished' | 'deleted' | 'categories'

type PublishMode = 'published' | 'scheduled' | 'unpublished'

function defaultScheduleLocalValue(): string {
  const target = new Date(Date.now() + 60 * 60 * 1000)
  target.setSeconds(0, 0)
  return isoToDatetimeLocalInput(target.toISOString())
}

const ADMIN_POSTS_PER_PAGE = 10

type ConfirmDialogState =
  | { kind: 'delete-blog'; post: CMSBlogPost }
  | { kind: 'permanent-delete-blog'; post: CMSBlogPost }
  | { kind: 'revert-blog'; post: CMSBlogPost }
  | { kind: 'delete-category'; category: CMSBlogCategory }
  | null

type ToastState = {
  id: number
  kind: 'success' | 'error'
  text: string
} | null

function createEmptyPost(groups: BlogCategoryGroupItem[]): CMSBlogPostInput {
  const firstGroup = groups[0] ?? {
    group: fallbackGroups[0].group,
    items: [...fallbackGroups[0].items],
  }
  return {
    title: '',
    slug: '',
    excerpt: '',
    content: [''],
    sections: [{ heading: '', paragraphs: [''], bullets: [] }],
    keyTakeaway: '',
    faqs: [],
    category: 'Marketing',
    categoryGroup: firstGroup.group,
    subcategory: firstGroup.items[0] ?? '',
    date: todayIsoDate(),
    readTime: '5 min read',
    image: '/images/blog-strategy.webp',
    author: 'NextAd Team',
    authorUserId: '',
    authorImage: '',
    metaTitle: '',
    metaDescription: '',
    seoKeywords: '',
    published: true,
    status: 'published',
    deleted: false,
    deletedAt: '',
    publishedAt: '',
    scheduledAt: '',
  }
}

function clonePostToDraft(post: CMSBlogPost): CMSBlogPostInput {
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content.length ? [...post.content] : [''],
    sections: post.sections.map((section) => ({
      heading: section.heading,
      paragraphs: [...section.paragraphs],
      bullets: [...section.bullets],
    })),
    keyTakeaway: post.keyTakeaway,
    faqs: post.faqs.map((faq) => ({ ...faq })),
    category: post.category,
    categoryGroup: post.categoryGroup,
    subcategory: post.subcategory,
    date: post.date,
    readTime: post.readTime,
    image: post.image,
    author: post.author,
    authorUserId: post.authorUserId ?? '',
    authorImage: post.authorImage ?? '',
    metaTitle: post.metaTitle ?? '',
    metaDescription: post.metaDescription ?? '',
    seoKeywords: post.seoKeywords ?? '',
    published: post.published,
    status: post.status,
    deleted: post.deleted,
    deletedAt: post.deletedAt,
    publishedAt: post.publishedAt,
    scheduledAt: post.scheduledAt ?? '',
  }
}

export default function BlogAdminView({
  initialPosts = [],
  initialCategories = [],
  initialStats,
  initialAuthors = [],
}: {
  initialPosts?: CMSBlogPost[]
  initialCategories?: CMSBlogCategory[]
  initialStats?: BlogStatsResponse
  initialAuthors?: AdminUserRecord[]
}) {
  const [posts, setPosts] = useState<CMSBlogPost[]>(initialPosts)
  const [categories, setCategories] = useState<CMSBlogCategory[]>(initialCategories)
  const [authors, setAuthors] = useState<AdminUserRecord[]>(initialAuthors)
  const [stats, setStats] = useState<BlogStatsResponse>(
    initialStats ?? {
      today: { date: todayIsoDate(), published: 0, unpublished: 0 },
      allTime: { total: 0, published: 0, scheduled: 0, unpublished: 0, deleted: 0 },
    },
  )
  const [activeTab, setActiveTab] = useState<AdminTab>('published')
  const [currentPage, setCurrentPage] = useState(1)

  const activeCategoryGroups = useMemo<BlogCategoryGroupItem[]>(() => {
    const grouped = groupActiveCategories(categories)
    if (grouped.length > 0) return grouped
    return fallbackGroups.map((g) => ({ group: g.group, items: [...g.items] }))
  }, [categories])

  const [draft, setDraft] = useState<CMSBlogPostInput>(() =>
    createEmptyPost(activeCategoryGroups),
  )
  const [publishMode, setPublishMode] = useState<PublishMode>('published')
  const [scheduleInput, setScheduleInput] = useState('')
  const [selectedId, setSelectedId] = useState<string | number | null>(null)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(initialPosts.length === 0)
  const [saving, setSaving] = useState(false)
  const [actionBusy, setActionBusy] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadingAuthorImage, setUploadingAuthorImage] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>(null)
  const [toast, setToast] = useState<ToastState>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastSeqRef = useRef(0)

  // Category manager form states
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryGroup, setNewCategoryGroup] = useState(
    () => activeCategoryGroups[0]?.group ?? fallbackGroups[0].group,
  )
  const [customGroupName, setCustomGroupName] = useState('')
  const [useCustomGroup, setUseCustomGroup] = useState(false)
  const [editingCategoryId, setEditingCategoryId] = useState<string | number | null>(
    null,
  )
  const [editCategoryName, setEditCategoryName] = useState('')
  const [editCategoryGroup, setEditCategoryGroup] = useState('')
  const [categoryBusy, setCategoryBusy] = useState(false)

  // Quick inline category add inside Blog Editor Form
  const [quickCatOpen, setQuickCatOpen] = useState(false)
  const [quickCatName, setQuickCatName] = useState('')
  const [quickCatGroup, setQuickCatGroup] = useState('')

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
    if (authors.length > 0) return
    const controller = new AbortController()
    void fetch('/api/admin/users', {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<{ users?: AdminUserRecord[] }>) : null))
      .then((data) => {
        if (!controller.signal.aborted && Array.isArray(data?.users)) {
          setAuthors(data.users)
        }
      })
      .catch(() => {
        // Ignore non-fatal author list load error.
      })
    return () => controller.abort()
  }, [authors.length])

  async function refreshStats() {
    try {
      const response = await fetch('/api/blogs/stats', {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      if (!response.ok) return
      const next = (await response.json()) as BlogStatsResponse
      setStats(next)
    } catch {
      // Ignore transient stats refresh failure.
    }
  }

  async function loadAllData() {
    setLoading(true)
    setError('')
    try {
      await fetch('/api/blogs/publish-scheduled', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
      }).catch(() => null)

      const [postsRes, catsRes, statsRes] = await Promise.all([
        fetch('/api/blog-posts?depth=0&limit=200&sort=-date', {
          credentials: 'same-origin',
          cache: 'no-store',
        }),
        fetch('/api/categories?includeDeleted=1', {
          credentials: 'same-origin',
          cache: 'no-store',
        }),
        fetch('/api/blogs/stats', {
          credentials: 'same-origin',
          cache: 'no-store',
        }),
      ])
      if (!postsRes.ok) throw new Error('Could not load blog posts.')
      const postsData = (await postsRes.json()) as { docs?: Record<string, unknown>[] }
      setPosts((postsData.docs ?? []).map(parseCMSBlogPost))

      if (catsRes.ok) {
        const catsData = (await catsRes.json()) as { categories?: CMSBlogCategory[] }
        if (Array.isArray(catsData.categories)) {
          setCategories(catsData.categories)
        }
      }
      if (statsRes.ok) {
        const statsData = (await statsRes.json()) as BlogStatsResponse
        setStats(statsData)
      }
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load blog posts.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialPosts.length > 0 && initialCategories.length > 0) return
    const controller = new AbortController()
    void Promise.all([
      fetch('/api/blog-posts?depth=0&limit=200&sort=-date', {
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      }),
      fetch('/api/categories?includeDeleted=1', {
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      }),
      fetch('/api/blogs/stats', {
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      }),
    ])
      .then(async ([postsRes, catsRes, statsRes]) => {
        if (!postsRes.ok) throw new Error('Could not load blog posts.')
        const postsJson = (await postsRes.json()) as { docs?: Record<string, unknown>[] }
        if (!controller.signal.aborted) {
          setPosts((postsJson.docs ?? []).map(parseCMSBlogPost))
        }
        if (catsRes.ok && !controller.signal.aborted) {
          const catsJson = (await catsRes.json()) as { categories?: CMSBlogCategory[] }
          if (Array.isArray(catsJson.categories)) {
            setCategories(catsJson.categories)
          }
        }
        if (statsRes.ok && !controller.signal.aborted) {
          const statsJson = (await statsRes.json()) as BlogStatsResponse
          setStats(statsJson)
        }
      })
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(loadError instanceof Error ? loadError.message : 'Could not load blog posts.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [initialPosts.length, initialCategories.length])

  const publishedPosts = useMemo(
    () => sortBlogsByLatest(posts.filter((p) => !p.deleted && p.status === 'published')),
    [posts],
  )
  const scheduledPosts = useMemo(
    () =>
      [...posts]
        .filter((p) => !p.deleted && p.status === 'scheduled')
        .sort((a, b) => (a.scheduledAt || '').localeCompare(b.scheduledAt || '')),
    [posts],
  )
  const unpublishedPosts = useMemo(
    () =>
      sortBlogsByLatest(
        posts.filter(
          (p) => !p.deleted && p.status !== 'published' && p.status !== 'scheduled',
        ),
      ),
    [posts],
  )
  const deletedPosts = useMemo(
    () => sortBlogsByLatest(posts.filter((p) => p.deleted || p.status === 'deleted')),
    [posts],
  )
  const activeCategories = useMemo(
    () => categories.filter((c) => !c.deleted && c.status !== 'deleted'),
    [categories],
  )
  const deletedCategories = useMemo(
    () => categories.filter((c) => c.deleted || c.status === 'deleted'),
    [categories],
  )

  function startCreate() {
    setEditing(true)
    setSelectedId(null)
    setDraft(createEmptyPost(activeCategoryGroups))
    setPublishMode('published')
    setScheduleInput('')
    setMessage('')
    setError('')
    setQuickCatOpen(false)
  }

  function startEdit(post: CMSBlogPost) {
    setEditing(true)
    setSelectedId(post.id)
    setDraft(clonePostToDraft(post))
    setPublishMode(
      post.status === 'scheduled'
        ? 'scheduled'
        : post.published
          ? 'published'
          : 'unpublished',
    )
    setScheduleInput(isoToDatetimeLocalInput(post.scheduledAt))
    setMessage('')
    setError('')
    setQuickCatOpen(false)
  }

  function backToList() {
    setPreviewOpen(false)
    setEditing(false)
    setSelectedId(null)
    setDraft(createEmptyPost(activeCategoryGroups))
    setPublishMode('published')
    setScheduleInput('')
    setMessage('')
    setError('')
    setQuickCatOpen(false)
  }

  function update<K extends keyof CMSBlogPostInput>(key: K, value: CMSBlogPostInput[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function updateSection(index: number, patch: Partial<CMSBlogSection>) {
    update(
      'sections',
      draft.sections.map((section, itemIndex) =>
        itemIndex === index ? { ...section, ...patch } : section,
      ),
    )
  }

  function updateFAQ(index: number, patch: Partial<CMSBlogFAQ>) {
    update(
      'faqs',
      draft.faqs.map((faq, itemIndex) => (itemIndex === index ? { ...faq, ...patch } : faq)),
    )
  }

  function updatePreviewText(
    field: BlogPreviewField,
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
      field === 'author' ||
      field === 'readTime' ||
      field === 'excerpt' ||
      field === 'keyTakeaway'
    ) {
      update(field, value)
    } else if (field === 'introParagraph' && index !== undefined) {
      update(
        'content',
        draft.content.map((p, pIndex) => (pIndex === index ? value : p)),
      )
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
        paragraphs: target.paragraphs.map((p, pIndex) => (pIndex === nestedIndex ? value : p)),
      })
    } else if (
      field === 'sectionBullet' &&
      index !== undefined &&
      nestedIndex !== undefined
    ) {
      const target = draft.sections[index]
      if (!target) return
      updateSection(index, {
        bullets: target.bullets.map((b, bIndex) => (bIndex === nestedIndex ? value : b)),
      })
    } else if (field === 'faqQuestion' && index !== undefined) {
      updateFAQ(index, { question: value })
    } else if (field === 'faqAnswer' && index !== undefined) {
      updateFAQ(index, { answer: value })
    }
  }

  async function handleFormImagePick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploadingImage(true)
    setError('')
    try {
      const nextImage = await uploadBlogImageToMedia(file, draft.title)
      update('image', nextImage)
      showToast('Cover photo uploaded to Supabase Storage.')
    } catch (uploadError) {
      const errMsg =
        uploadError instanceof Error ? uploadError.message : 'Could not upload image.'
      setError(errMsg)
      showToast(errMsg, 'error')
    } finally {
      setUploadingImage(false)
    }
  }

  async function handleAuthorImagePick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploadingAuthorImage(true)
    setError('')
    try {
      const nextAvatar = await uploadAvatarImageToMedia(
        file,
        draft.author || 'Blog author photo',
      )
      update('authorImage', nextAvatar)
      showToast('Author photo uploaded to Supabase Storage.')
    } catch (uploadError) {
      const errMsg =
        uploadError instanceof Error ? uploadError.message : 'Could not upload author photo.'
      setError(errMsg)
      showToast(errMsg, 'error')
    } finally {
      setUploadingAuthorImage(false)
    }
  }

  function handleSelectAuthorUser(userId: string) {
    if (!userId) {
      setDraft((current) => ({
        ...current,
        authorUserId: '',
        author: current.author || 'NextAd Team',
      }))
      return
    }
    const matched = authors.find((u) => String(u.id) === userId)
    if (!matched) {
      update('authorUserId', userId)
      return
    }
    setDraft((current) => ({
      ...current,
      authorUserId: String(matched.id),
      author: matched.name || matched.email.split('@')[0] || current.author,
      authorImage: matched.avatar || current.authorImage,
    }))
  }

  async function savePost(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    const slug = makeBlogSlug(draft.slug || draft.title)
    if (!draft.title.trim() || !slug) {
      setError('Enter a blog title before saving.')
      return
    }

    let scheduledAtIso = ''
    if (publishMode === 'scheduled') {
      scheduledAtIso = datetimeLocalInputToIso(scheduleInput)
      if (!scheduledAtIso) {
        const msg = 'Select a future date and time to schedule this blog post.'
        setError(msg)
        showToast(msg, 'error')
        return
      }
      if (new Date(scheduledAtIso).getTime() <= new Date().getTime()) {
        const msg = 'Scheduled date and time must be in the future.'
        setError(msg)
        showToast(msg, 'error')
        return
      }
    }

    setSaving(true)
    setMessage('')
    setError('')

    const isPublishedNow = publishMode === 'published'
    const nextPublishedAt =
      isPublishedNow && !draft.publishedAt
        ? new Date().toISOString()
        : isPublishedNow
          ? draft.publishedAt
          : ''

    const scheduledDateKey =
      publishMode === 'scheduled' && scheduledAtIso
        ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
            new Date(scheduledAtIso),
          )
        : ''

    const body: CMSBlogPostInput = {
      ...draft,
      title: draft.title.trim(),
      slug,
      excerpt: draft.excerpt.trim(),
      content: draft.content.map((p) => p.trim()).filter(Boolean),
      sections: draft.sections
        .map((section) => ({
          heading: section.heading.trim(),
          paragraphs: section.paragraphs.map((p) => p.trim()).filter(Boolean),
          bullets: section.bullets.map((b) => b.trim()).filter(Boolean),
        }))
        .filter(
          (section) =>
            section.heading || section.paragraphs.length > 0 || section.bullets.length > 0,
        ),
      keyTakeaway: draft.keyTakeaway.trim(),
      faqs: draft.faqs
        .map((faq) => ({ question: faq.question.trim(), answer: faq.answer.trim() }))
        .filter((faq) => faq.question || faq.answer),
      category: draft.category.trim() || 'Marketing',
      categoryGroup: draft.categoryGroup || activeCategoryGroups[0]?.group || '',
      subcategory: draft.subcategory || activeCategoryGroups[0]?.items[0] || '',
      date: scheduledDateKey || draft.date || todayIsoDate(),
      readTime: draft.readTime.trim() || '5 min read',
      image: draft.image.trim() || '/images/blog-strategy.webp',
      author: draft.author.trim() || 'NextAd Team',
      authorUserId: draft.authorUserId.trim(),
      authorImage: draft.authorImage.trim(),
      metaTitle: draft.metaTitle.trim(),
      metaDescription: draft.metaDescription.trim(),
      seoKeywords: draft.seoKeywords.trim(),
      published: isPublishedNow,
      status: publishMode,
      deleted: false,
      deletedAt: '',
      publishedAt: nextPublishedAt,
      scheduledAt: scheduledAtIso,
    }

    try {
      const response = await fetch(
        selectedId === null ? '/api/blog-posts' : `/api/blog-posts/${selectedId}`,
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
        throw new Error(result?.errors?.[0]?.message ?? 'Could not save this blog post.')
      }

      const raw = (await response.json()) as {
        doc?: Record<string, unknown>
      } & Record<string, unknown>
      const saved = parseCMSBlogPost(raw.doc ?? raw)
      setEditing(true)
      setSelectedId(saved.id)
      setDraft(clonePostToDraft(saved))
      setPublishMode(
        saved.status === 'scheduled'
          ? 'scheduled'
          : saved.published
            ? 'published'
            : 'unpublished',
      )
      setScheduleInput(isoToDatetimeLocalInput(saved.scheduledAt))
      setPosts((current) =>
        sortBlogsByLatest([
          ...current.filter((item) => item.id !== saved.id),
          saved,
        ]),
      )
      setActiveTab(
        saved.status === 'scheduled'
          ? 'scheduled'
          : saved.published
            ? 'published'
            : 'unpublished',
      )
      setCurrentPage(1)
      const toastMsg =
        saved.status === 'scheduled'
          ? `Blog scheduled for ${formatScheduledDateTime(saved.scheduledAt)} IST.`
          : saved.published
            ? 'Blog post saved and published.'
            : 'Blog saved to Unpublished Blogs.'
      setMessage(toastMsg)
      showToast(toastMsg)
      void refreshStats()
    } catch (saveError) {
      const errMsg =
        saveError instanceof Error ? saveError.message : 'Could not save this blog post.'
      setError(errMsg)
      showToast(errMsg, 'error')
    } finally {
      setSaving(false)
    }
  }

  async function executeSoftDeleteBlog(post: CMSBlogPost) {
    setActionBusy(true)
    try {
      const response = await fetch(`/api/admin/blogs/${post.id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      })
      const data = (await response.json().catch(() => null)) as {
        doc?: Record<string, unknown>
        error?: string
        message?: string
      } | null
      if (!response.ok) {
        throw new Error(data?.error ?? 'Could not delete this blog post.')
      }
      const updated = data?.doc
        ? parseCMSBlogPost(data.doc)
        : { ...post, deleted: true, status: 'deleted' as const, published: false }

      setPosts((current) =>
        current.map((item) => (item.id === post.id ? updated : item)),
      )
      if (selectedId === post.id) {
        backToList()
      }
      setActiveTab('deleted')
      showToast(data?.message ?? 'Blog moved to Deleted Blogs.')
      void refreshStats()
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not delete this blog post.',
        'error',
      )
    } finally {
      setActionBusy(false)
      setConfirmDialog(null)
    }
  }

  async function executePermanentDeleteBlog(post: CMSBlogPost) {
    setActionBusy(true)
    try {
      const response = await fetch(`/api/admin/blogs/${post.id}?permanent=true`, {
        method: 'DELETE',
        credentials: 'same-origin',
      })
      const data = (await response.json().catch(() => null)) as {
        error?: string
        message?: string
      } | null
      if (!response.ok) {
        throw new Error(
          data?.error ?? 'Could not permanently delete this blog post.',
        )
      }
      setPosts((current) => current.filter((item) => item.id !== post.id))
      if (selectedId === post.id) {
        backToList()
      }
      showToast(data?.message ?? 'Blog permanently deleted from database.')
      void refreshStats()
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Could not permanently delete this blog post.',
        'error',
      )
    } finally {
      setActionBusy(false)
      setConfirmDialog(null)
    }
  }

  async function executeRevertBlog(post: CMSBlogPost) {
    setActionBusy(true)
    try {
      const response = await fetch(`/api/admin/blogs/${post.id}/revert`, {
        method: 'POST',
        credentials: 'same-origin',
      })
      const data = (await response.json().catch(() => null)) as {
        doc?: Record<string, unknown>
        error?: string
        message?: string
      } | null
      if (!response.ok) {
        throw new Error(data?.error ?? 'Could not revert this blog post.')
      }
      const updated = data?.doc
        ? parseCMSBlogPost(data.doc)
        : {
            ...post,
            deleted: false,
            status: 'unpublished' as const,
            published: false,
            deletedAt: '',
          }

      setPosts((current) =>
        current.map((item) => (item.id === post.id ? updated : item)),
      )
      setActiveTab('unpublished')
      showToast(data?.message ?? 'Blog reverted to Unpublished Blogs.')
      void refreshStats()
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not revert this blog post.',
        'error',
      )
    } finally {
      setActionBusy(false)
      setConfirmDialog(null)
    }
  }

  async function createCategory(name: string, group: string, selectInDraft = false) {
    const cleanName = name.trim()
    const cleanGroup = group.trim()
    if (!cleanName || !cleanGroup) {
      showToast('Enter both category name and group.', 'error')
      return false
    }

    setCategoryBusy(true)
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, group: cleanGroup }),
      })
      const data = (await response.json().catch(() => null)) as {
        category?: CMSBlogCategory
        categories?: CMSBlogCategory[]
        error?: string
        message?: string
      } | null
      if (!response.ok) {
        throw new Error(data?.error ?? 'Could not add category.')
      }
      if (Array.isArray(data?.categories)) {
        setCategories(data.categories)
      } else if (data?.category) {
        setCategories((prev) => [...prev, data.category!])
      }
      if (selectInDraft && data?.category) {
        setDraft((current) => ({
          ...current,
          categoryGroup: data.category!.group,
          subcategory: data.category!.name,
        }))
      }
      showToast(data?.message ?? 'Category added successfully.')
      return true
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not add category.',
        'error',
      )
      return false
    } finally {
      setCategoryBusy(false)
    }
  }

  async function handleAddCategorySubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const resolvedGroup = useCustomGroup ? customGroupName : newCategoryGroup
    const ok = await createCategory(newCategoryName, resolvedGroup, false)
    if (ok) {
      setNewCategoryName('')
      setCustomGroupName('')
      setUseCustomGroup(false)
    }
  }

  async function handleUpdateCategory(id: string | number) {
    if (!editCategoryName.trim() || !editCategoryGroup.trim()) {
      showToast('Category name and group are required.', 'error')
      return
    }
    setCategoryBusy(true)
    try {
      const response = await fetch(`/api/categories/${id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editCategoryName.trim(),
          group: editCategoryGroup.trim(),
        }),
      })
      const data = (await response.json().catch(() => null)) as {
        categories?: CMSBlogCategory[]
        error?: string
        message?: string
      } | null
      if (!response.ok) throw new Error(data?.error ?? 'Could not update category.')
      if (Array.isArray(data?.categories)) {
        setCategories(data.categories)
      }
      setEditingCategoryId(null)
      showToast(data?.message ?? 'Category updated successfully.')
      void loadAllData()
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not update category.',
        'error',
      )
    } finally {
      setCategoryBusy(false)
    }
  }

  async function executeSoftDeleteCategory(category: CMSBlogCategory) {
    setActionBusy(true)
    try {
      const response = await fetch(`/api/categories/${category.id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      })
      const data = (await response.json().catch(() => null)) as {
        categories?: CMSBlogCategory[]
        error?: string
        message?: string
      } | null
      if (!response.ok) throw new Error(data?.error ?? 'Could not delete category.')
      if (Array.isArray(data?.categories)) {
        setCategories(data.categories)
      }
      showToast(data?.message ?? 'Category moved to deleted.')
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not delete category.',
        'error',
      )
    } finally {
      setActionBusy(false)
      setConfirmDialog(null)
    }
  }

  async function restoreCategory(category: CMSBlogCategory) {
    setCategoryBusy(true)
    try {
      const response = await fetch(`/api/categories/${category.id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restore' }),
      })
      const data = (await response.json().catch(() => null)) as {
        categories?: CMSBlogCategory[]
        error?: string
        message?: string
      } | null
      if (!response.ok) throw new Error(data?.error ?? 'Could not restore category.')
      if (Array.isArray(data?.categories)) {
        setCategories(data.categories)
      }
      showToast(data?.message ?? 'Category restored.')
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not restore category.',
        'error',
      )
    } finally {
      setCategoryBusy(false)
    }
  }

  async function importDefaultPosts() {
    setSaving(true)
    setMessage('')
    setError('')
    try {
      const existingSlugs = new Set(posts.map((post) => post.slug))
      for (const post of defaultPosts) {
        if (existingSlugs.has(post.slug)) continue
        const body = toCMSBlogInput(post)
        const response = await fetch('/api/blog-posts', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        if (!response.ok) {
          const result = (await response.json().catch(() => null)) as {
            errors?: { message?: string }[]
          } | null
          throw new Error(result?.errors?.[0]?.message ?? `Could not import ${post.title}.`)
        }
        existingSlugs.add(post.slug)
      }
      await loadAllData()
      showToast('Default blog posts imported.')
    } catch (importError) {
      showToast(
        importError instanceof Error ? importError.message : 'Could not import default blogs.',
        'error',
      )
    } finally {
      setSaving(false)
    }
  }

  const missingDefaultPosts = defaultPosts.some(
    (post) => !posts.some((saved) => saved.slug === post.slug),
  )

  const currentGroupConfig = useMemo(() => {
    const matched = activeCategoryGroups.find((g) => g.group === draft.categoryGroup)
    if (matched) return matched
    return activeCategoryGroups[0] ?? { group: draft.categoryGroup, items: [] }
  }, [activeCategoryGroups, draft.categoryGroup])

  const subcategoryOptions = useMemo(() => {
    const items = [...currentGroupConfig.items]
    if (draft.subcategory && !items.includes(draft.subcategory)) {
      items.unshift(draft.subcategory)
    }
    return items
  }, [currentGroupConfig.items, draft.subcategory])

  const selectedAuthorUser = useMemo(
    () =>
      draft.authorUserId
        ? authors.find((u) => String(u.id) === String(draft.authorUserId)) ?? null
        : null,
    [authors, draft.authorUserId],
  )

  const selectableAuthors = useMemo(
    () =>
      authors.filter(
        (u) => u.active || String(u.id) === String(draft.authorUserId),
      ),
    [authors, draft.authorUserId],
  )

  const previewAuthorProfile = useMemo<BlogAuthorProfile | undefined>(() => {
    if (!selectedAuthorUser) {
      if (!draft.authorImage.trim()) return undefined
      return {
        id: 'preview-author',
        slug: '',
        name: draft.author.trim() || 'NextAd Team',
        avatar: draft.authorImage.trim(),
      }
    }
    return {
      id: String(selectedAuthorUser.id),
      slug: selectedAuthorUser.profileSlug,
      name: draft.author.trim() || selectedAuthorUser.name || selectedAuthorUser.email,
      designation: selectedAuthorUser.designation,
      avatar: draft.authorImage.trim() || selectedAuthorUser.avatar,
      bio: selectedAuthorUser.bio,
      linkedin: selectedAuthorUser.linkedin,
      instagram: selectedAuthorUser.instagram,
      facebook: selectedAuthorUser.facebook,
    }
  }, [selectedAuthorUser, draft.author, draft.authorImage])

  const relatedPreviewPosts = useMemo(
    () =>
      publishedPosts
        .filter((item) => item.id !== selectedId && item.slug !== draft.slug)
        .slice(0, 3)
        .map((item) => toFrontendBlogPost(item)),
    [publishedPosts, selectedId, draft.slug],
  )

  const currentEditingPost = useMemo(
    () => (selectedId !== null ? posts.find((p) => p.id === selectedId) ?? null : null),
    [posts, selectedId],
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
        aria-labelledby="na-confirm-title"
        className="na-admin-confirm-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="na-admin-confirm-icon">
          <AlertTriangle size={22} aria-hidden="true" />
        </div>
        {confirmDialog.kind === 'delete-blog' && (
          <>
            <h2 id="na-confirm-title">Want to delete this blog?</h2>
            <p>
              &ldquo;{confirmDialog.post.title}&rdquo; will be moved to the{' '}
              <strong>Deleted Blogs</strong> section (it is not permanently deleted).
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
                onClick={() => void executeSoftDeleteBlog(confirmDialog.post)}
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

        {confirmDialog.kind === 'permanent-delete-blog' && (
          <>
            <h2 id="na-confirm-title">Delete this blog permanently?</h2>
            <p>
              &ldquo;{confirmDialog.post.title}&rdquo; will be{' '}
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
                onClick={() => void executePermanentDeleteBlog(confirmDialog.post)}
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

        {confirmDialog.kind === 'revert-blog' && (
          <>
            <h2 id="na-confirm-title">Move blog to Unpublished Blogs?</h2>
            <p>
              &ldquo;{confirmDialog.post.title}&rdquo; will be reverted from Deleted Blogs and moved into{' '}
              <strong>Unpublished Blogs</strong>.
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
                onClick={() => void executeRevertBlog(confirmDialog.post)}
                disabled={actionBusy}
              >
                {actionBusy ? (
                  <LoaderCircle className="na-admin-spinner" size={15} />
                ) : (
                  <RotateCcw size={15} />
                )}
                {actionBusy ? 'Reverting...' : 'OK, Move to Unpublished'}
              </button>
            </div>
          </>
        )}

        {confirmDialog.kind === 'delete-category' && (
          <>
            <h2 id="na-confirm-title">Want to delete this category?</h2>
            <p>
              &ldquo;{confirmDialog.category.name}&rdquo; will be marked as deleted and removed from active dropdowns and public topic filters.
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
                onClick={() => void executeSoftDeleteCategory(confirmDialog.category)}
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
      </div>
    </div>
  ) : null

  if (previewOpen) {
    const previewPost = toFrontendBlogPost(
      {
        ...draft,
        id: selectedId ?? 'preview',
        content: draft.content.length ? draft.content : [''],
        sections: draft.sections,
        faqs: draft.faqs,
      },
      previewAuthorProfile,
    )

    return (
      <div className="na-admin-page na-admin-full-preview">
        {toastPortal}
        {confirmModal}
        <header className="na-admin-page-header">
          <div>
            <p className="na-admin-eyebrow">LIVE BLOG PREVIEW</p>
            <h1>{draft.title || 'Your blog post'}</h1>
            <p className="na-admin-subtitle">
              Click any text, sidebar section heading, or cover photo to edit directly in the preview.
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
          <CMSBlogPostPage
            post={previewPost}
            relatedPosts={relatedPreviewPosts}
            categoryGroups={activeCategoryGroups}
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
              onClick={() => void savePost()}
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
    const displayedPosts =
      activeTab === 'published'
        ? publishedPosts
        : activeTab === 'scheduled'
          ? scheduledPosts
          : activeTab === 'unpublished'
            ? unpublishedPosts
            : deletedPosts

    const totalPages = Math.max(1, Math.ceil(displayedPosts.length / ADMIN_POSTS_PER_PAGE))
    const safePage = Math.min(currentPage, totalPages)
    const startIndex = (safePage - 1) * ADMIN_POSTS_PER_PAGE
    const paginatedPosts = displayedPosts.slice(startIndex, startIndex + ADMIN_POSTS_PER_PAGE)

    function switchTab(nextTab: AdminTab) {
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
            <h1>Blog Posts &amp; Categories</h1>
            <p className="na-admin-subtitle">
              Manage published, unpublished, and deleted blogs, plus dynamic blog categories.
            </p>
          </div>
          <div className="na-admin-service-header-actions">
            {missingDefaultPosts && (
              <button
                className="na-admin-button na-admin-button-secondary"
                type="button"
                onClick={() => void importDefaultPosts()}
                disabled={saving}
              >
                <ArrowDownToLine size={16} aria-hidden="true" /> Import default blogs
              </button>
            )}
            <button
              className="na-admin-button na-admin-button-primary"
              type="button"
              onClick={startCreate}
            >
              <Plus size={17} aria-hidden="true" /> Create new post
            </button>
          </div>
        </header>

        {/* Stats strip from /api/blogs/stats */}
        <section className="na-admin-stats-strip" aria-label="Blog statistics">
          <div className="na-admin-stat-card">
            <small>Published Today ({stats.today.date})</small>
            <strong>{stats.today.published}</strong>
          </div>
          <div className="na-admin-stat-card">
            <small>Unpublished Today</small>
            <strong>{stats.today.unpublished}</strong>
          </div>
          <div className="na-admin-stat-card is-published">
            <small>All-Time Published</small>
            <strong>{stats.allTime.published}</strong>
          </div>
          <div className="na-admin-stat-card is-scheduled">
            <small>Scheduled</small>
            <strong>{stats.allTime.scheduled}</strong>
          </div>
          <div className="na-admin-stat-card is-unpublished">
            <small>All-Time Unpublished</small>
            <strong>{stats.allTime.unpublished}</strong>
          </div>
          <div className="na-admin-stat-card is-deleted">
            <small>Deleted Blogs</small>
            <strong>{stats.allTime.deleted}</strong>
          </div>
        </section>

        {/* Section tabs */}
        <div className="na-admin-tabs" role="tablist" aria-label="Blog workspace sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'published'}
            className={`na-admin-tab${activeTab === 'published' ? ' is-active' : ''}`}
            onClick={() => switchTab('published')}
          >
            Published Blogs <span>{publishedPosts.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'scheduled'}
            className={`na-admin-tab${activeTab === 'scheduled' ? ' is-active' : ''}`}
            onClick={() => switchTab('scheduled')}
          >
            <CalendarClock size={14} aria-hidden="true" /> Scheduled{' '}
            <span>{scheduledPosts.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'unpublished'}
            className={`na-admin-tab${activeTab === 'unpublished' ? ' is-active' : ''}`}
            onClick={() => switchTab('unpublished')}
          >
            Unpublished Blogs <span>{unpublishedPosts.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'deleted'}
            className={`na-admin-tab${activeTab === 'deleted' ? ' is-active' : ''}`}
            onClick={() => switchTab('deleted')}
          >
            Deleted Blogs <span>{deletedPosts.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'categories'}
            className={`na-admin-tab${activeTab === 'categories' ? ' is-active' : ''}`}
            onClick={() => switchTab('categories')}
          >
            <Tag size={14} aria-hidden="true" /> Categories{' '}
            <span>{activeCategories.length}</span>
          </button>
        </div>

        {error && (
          <p className="na-admin-error na-admin-list-message" role="alert">
            {error}
          </p>
        )}

        {activeTab === 'categories' ? (
          <section className="na-admin-categories-panel" aria-label="Manage blog categories">
            <form className="na-admin-form na-admin-category-form" onSubmit={handleAddCategorySubmit}>
              <div className="na-admin-form-heading">
                <div>
                  <h2>Add new category</h2>
                  <p>New categories immediately appear in the blog form dropdown and public topic filters.</p>
                </div>
              </div>
              <div className="na-admin-editor-grid">
                <label className="na-admin-field">
                  <span>Category name</span>
                  <input
                    required
                    placeholder="e.g. Video Marketing"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                  />
                </label>

                <div className="na-admin-field">
                  <span>Category group</span>
                  {useCustomGroup ? (
                    <div className="na-admin-group-input-row">
                      <input
                        required
                        placeholder="Enter new group name..."
                        value={customGroupName}
                        onChange={(e) => setCustomGroupName(e.target.value)}
                      />
                      <button
                        type="button"
                        className="na-admin-button na-admin-button-secondary"
                        onClick={() => setUseCustomGroup(false)}
                      >
                        Existing
                      </button>
                    </div>
                  ) : (
                    <div className="na-admin-group-input-row">
                      <select
                        value={newCategoryGroup}
                        onChange={(e) => setNewCategoryGroup(e.target.value)}
                      >
                        {activeCategoryGroups.map((g) => (
                          <option key={g.group} value={g.group}>
                            {g.group}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="na-admin-button na-admin-button-secondary"
                        onClick={() => setUseCustomGroup(true)}
                      >
                        + New group
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="na-admin-form-footer">
                <span className="na-admin-empty-hint">
                  Categories use soft-delete (`status` &amp; `deleted` fields).
                </span>
                <button
                  type="submit"
                  className="na-admin-button na-admin-button-primary"
                  disabled={categoryBusy}
                >
                  {categoryBusy ? (
                    <LoaderCircle className="na-admin-spinner" size={15} />
                  ) : (
                    <FolderPlus size={15} />
                  )}
                  Add category
                </button>
              </div>
            </form>

            <div className="na-admin-category-list-card">
              <div className="na-admin-form-heading">
                <div>
                  <h2>Active categories ({activeCategories.length})</h2>
                  <p>Update category names or groups, or move unused categories to deleted.</p>
                </div>
              </div>
              {activeCategories.length ? (
                <div className="na-admin-category-rows">
                  {activeCategories.map((cat) => {
                    const isEditingCat = editingCategoryId === cat.id
                    return (
                      <div className="na-admin-category-row" key={cat.id}>
                        {isEditingCat ? (
                          <div className="na-admin-category-edit-grid">
                            <input
                              value={editCategoryName}
                              onChange={(e) => setEditCategoryName(e.target.value)}
                              aria-label="Edit category name"
                            />
                            <input
                              value={editCategoryGroup}
                              onChange={(e) => setEditCategoryGroup(e.target.value)}
                              aria-label="Edit category group"
                            />
                            <div className="na-admin-category-row-actions">
                              <button
                                type="button"
                                className="na-admin-button na-admin-button-primary"
                                onClick={() => void handleUpdateCategory(cat.id)}
                                disabled={categoryBusy}
                              >
                                <Check size={14} /> Save
                              </button>
                              <button
                                type="button"
                                className="na-admin-button na-admin-button-secondary"
                                onClick={() => setEditingCategoryId(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="na-admin-category-row-info">
                              <strong>{cat.name}</strong>
                              <small>{cat.group}</small>
                            </div>
                            <div className="na-admin-category-row-actions">
                              <button
                                type="button"
                                className="na-admin-button na-admin-button-secondary"
                                onClick={() => {
                                  setEditingCategoryId(cat.id)
                                  setEditCategoryName(cat.name)
                                  setEditCategoryGroup(cat.group)
                                }}
                              >
                                <PencilLine size={14} /> Update
                              </button>
                              <button
                                type="button"
                                className="na-admin-button na-admin-button-danger-outline"
                                onClick={() =>
                                  setConfirmDialog({
                                    kind: 'delete-category',
                                    category: cat,
                                  })
                                }
                              >
                                <Trash2 size={14} /> Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="na-admin-empty-hint">No active categories yet.</p>
              )}
            </div>

            {deletedCategories.length > 0 && (
              <div className="na-admin-category-list-card">
                <div className="na-admin-form-heading">
                  <div>
                    <h2>Deleted categories ({deletedCategories.length})</h2>
                    <p>Soft-deleted categories can be restored anytime.</p>
                  </div>
                </div>
                <div className="na-admin-category-rows">
                  {deletedCategories.map((cat) => (
                    <div className="na-admin-category-row is-deleted" key={cat.id}>
                      <div className="na-admin-category-row-info">
                        <strong>{cat.name}</strong>
                        <small>{cat.group} · Deleted</small>
                      </div>
                      <div className="na-admin-category-row-actions">
                        <button
                          type="button"
                          className="na-admin-button na-admin-button-secondary"
                          onClick={() => void restoreCategory(cat)}
                          disabled={categoryBusy}
                        >
                          <RotateCcw size={14} /> Restore
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        ) : loading ? (
          <div className="na-admin-service-loading">
            <LoaderCircle className="na-admin-spinner" size={20} /> Loading blog posts
          </div>
        ) : displayedPosts.length ? (
          <>
          <section className="na-admin-blog-grid" aria-label={`${activeTab} blog posts`}>
            {paginatedPosts.map((post) => (
              <article className="na-admin-blog-card is-interactive" key={post.id}>
                <div
                  className="na-admin-blog-card-clickable"
                  onClick={() => {
                    if (activeTab !== 'deleted') startEdit(post)
                  }}
                >
                  <span className="na-admin-blog-card-media">
                    {isDisplayableImage(post.image) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={post.image} alt={post.title} />
                    ) : (
                      <span className="na-admin-blog-card-fallback" />
                    )}
                    <span className="na-admin-blog-card-badges">
                      <span className="na-admin-blog-card-category">
                        {post.subcategory || post.category || 'Marketing'}
                      </span>
                      <span
                        className={
                          post.deleted
                            ? 'na-admin-status is-deleted'
                            : post.status === 'scheduled'
                              ? 'na-admin-status is-scheduled'
                              : post.published
                                ? 'na-admin-status is-published'
                                : 'na-admin-status'
                        }
                      >
                        {post.deleted
                          ? 'Deleted'
                          : post.status === 'scheduled'
                            ? 'Scheduled'
                            : post.published
                              ? 'Published'
                              : 'Unpublished'}
                      </span>
                    </span>
                  </span>
                  <span className="na-admin-blog-card-copy">
                    <strong>{post.title}</strong>
                    <small>{post.excerpt || post.slug}</small>
                  </span>
                </div>

                <div className="na-admin-blog-card-footer">
                  <span>
                    {post.status === 'scheduled' && post.scheduledAt ? (
                      <>
                        <small className="na-admin-scheduled-time">
                          <Clock size={12} aria-hidden="true" />
                          {formatScheduledDateTime(post.scheduledAt)} IST
                        </small>
                        <strong>Auto-publishes</strong>
                      </>
                    ) : (
                      <>
                        <small>{post.date}</small>
                        <strong>{post.readTime || '5 min read'}</strong>
                      </>
                    )}
                  </span>
                  {activeTab === 'deleted' ? (
                    <div className="na-admin-card-actions">
                      <button
                        type="button"
                        className="na-admin-button na-admin-button-secondary na-admin-card-action-btn"
                        onClick={() => setConfirmDialog({ kind: 'revert-blog', post })}
                      >
                        <RotateCcw size={14} aria-hidden="true" /> Revert
                      </button>
                      <button
                        type="button"
                        className="na-admin-card-icon-btn is-danger"
                        onClick={() =>
                          setConfirmDialog({ kind: 'permanent-delete-blog', post })
                        }
                        title="Delete permanently from database"
                        aria-label={`Permanently delete ${post.title}`}
                      >
                        <Trash2 size={14} aria-hidden="true" /> Delete permanently
                      </button>
                    </div>
                  ) : (
                    <div className="na-admin-card-actions">
                      <button
                        type="button"
                        className="na-admin-card-icon-btn"
                        onClick={() => startEdit(post)}
                        title="Edit blog"
                      >
                        <PencilLine size={14} aria-hidden="true" /> Edit{' '}
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="na-admin-card-icon-btn is-danger"
                        onClick={() => setConfirmDialog({ kind: 'delete-blog', post })}
                        title="Move to deleted blogs"
                        aria-label={`Delete ${post.title}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </section>

          {displayedPosts.length > ADMIN_POSTS_PER_PAGE && (
            <div className="na-admin-pagination-wrap">
              <nav className="na-admin-pagination" aria-label="Blog posts pagination">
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
            <div className="na-admin-welcome-icon">
              <Plus size={19} aria-hidden="true" />
            </div>
            <div>
              <h2>
                {activeTab === 'published'
                  ? 'No published blogs yet'
                  : activeTab === 'scheduled'
                    ? 'No scheduled blogs'
                    : activeTab === 'unpublished'
                      ? 'No unpublished blogs'
                      : 'No deleted blogs'}
              </h2>
              <p>
                {activeTab === 'deleted'
                  ? 'Soft-deleted blogs will appear here so you can revert them anytime.'
                  : activeTab === 'scheduled'
                    ? 'Write a blog and pick "Schedule for later" to auto-publish it at your chosen date & time.'
                    : 'Create a new blog post or switch tabs to manage existing blogs.'}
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
          <button
            className="na-admin-back-button"
            type="button"
            onClick={backToList}
          >
            <ArrowLeft size={15} aria-hidden="true" /> All blog posts
          </button>
          <p className="na-admin-eyebrow">BLOG EDITOR</p>
          <h1>{selectedId === null ? 'Create a blog post' : draft.title || 'Edit blog post'}</h1>
          <p className="na-admin-subtitle">
            Write your article, assign a category, upload a cover photo, preview it live, and publish.
          </p>
        </div>
        <div className="na-admin-service-header-actions">
          {selectedId !== null && draft.published && draft.slug && (
            <a
              className="na-admin-button na-admin-button-secondary"
              href={`/blog/${draft.slug}`}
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
            <Eye size={16} aria-hidden="true" /> Preview post
          </button>
          {currentEditingPost && !currentEditingPost.deleted && (
            <button
              className="na-admin-button na-admin-button-danger-outline"
              type="button"
              onClick={() =>
                setConfirmDialog({ kind: 'delete-blog', post: currentEditingPost })
              }
              disabled={saving || actionBusy}
            >
              <Trash2 size={15} aria-hidden="true" /> Delete
            </button>
          )}
        </div>
      </header>

      <form className="na-admin-form na-admin-service-form" onSubmit={savePost}>
        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Post details &amp; category</h2>
              <p>Title, URL slug, dynamic category assignment, and publishing metadata.</p>
            </div>
            <button
              type="button"
              className="na-admin-button na-admin-button-secondary"
              onClick={() => {
                setQuickCatGroup(draft.categoryGroup || activeCategoryGroups[0]?.group || '')
                setQuickCatOpen((prev) => !prev)
              }}
            >
              <FolderPlus size={15} aria-hidden="true" />{' '}
              {quickCatOpen ? 'Close quick add' : '+ New category'}
            </button>
          </div>

          {quickCatOpen && (
            <div className="na-admin-quick-category-box">
              <label className="na-admin-field">
                <span>New category name</span>
                <input
                  placeholder="e.g. Video Marketing"
                  value={quickCatName}
                  onChange={(e) => setQuickCatName(e.target.value)}
                />
              </label>
              <label className="na-admin-field">
                <span>Group</span>
                <input
                  list="na-category-groups-list"
                  placeholder="Select or type group..."
                  value={quickCatGroup}
                  onChange={(e) => setQuickCatGroup(e.target.value)}
                />
                <datalist id="na-category-groups-list">
                  {activeCategoryGroups.map((g) => (
                    <option key={g.group} value={g.group} />
                  ))}
                </datalist>
              </label>
              <button
                type="button"
                className="na-admin-button na-admin-button-primary"
                disabled={categoryBusy}
                onClick={() => {
                  void createCategory(quickCatName, quickCatGroup, true).then((ok) => {
                    if (ok) {
                      setQuickCatName('')
                      setQuickCatOpen(false)
                    }
                  })
                }}
              >
                {categoryBusy ? (
                  <LoaderCircle className="na-admin-spinner" size={14} />
                ) : (
                  <Check size={14} />
                )}
                Add to dropdown
              </button>
            </div>
          )}

          <div className="na-admin-editor-grid">
            <label className="na-admin-field">
              <span>Blog title</span>
              <input
                required
                maxLength={180}
                placeholder="e.g. How to Scale Google Ads ROI in 2027"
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
                maxLength={180}
                value={draft.slug}
                onChange={(event) => update('slug', makeBlogSlug(event.target.value))}
              />
              <small>URL: /blog/{draft.slug || 'your-blog-slug'}</small>
            </label>

            <label className="na-admin-field">
              <span>Category group</span>
              <select
                value={draft.categoryGroup}
                onChange={(event) => {
                  const nextGroup = event.target.value
                  const matched = activeCategoryGroups.find((g) => g.group === nextGroup)
                  setDraft((current) => ({
                    ...current,
                    categoryGroup: nextGroup,
                    subcategory: matched?.items[0] ?? current.subcategory,
                  }))
                }}
              >
                {activeCategoryGroups.map((group) => (
                  <option key={group.group} value={group.group}>
                    {group.group}
                  </option>
                ))}
              </select>
            </label>

            <label className="na-admin-field">
              <span>Category (Topic)</span>
              <select
                value={draft.subcategory}
                onChange={(event) => update('subcategory', event.target.value)}
              >
                {subcategoryOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <small>Blogs appear under this topic in the sidebar &amp; Browse Topics.</small>
            </label>

            <label className="na-admin-field">
              <span>Card badge label</span>
              <input
                placeholder="e.g. SEO, Google Ads, Business"
                value={draft.category}
                onChange={(event) => update('category', event.target.value)}
              />
            </label>

            <label className="na-admin-field">
              <span>Author (Select user)</span>
              <select
                value={draft.authorUserId}
                onChange={(event) => handleSelectAuthorUser(event.target.value)}
              >
                <option value="">Custom / NextAd Team</option>
                {selectableAuthors.map((u) => (
                  <option key={String(u.id)} value={String(u.id)}>
                    {u.name ? `${u.name} (${u.email})` : u.email}
                    {!u.active ? ' — Inactive' : ''}
                  </option>
                ))}
              </select>
              <small>
                Selected user&apos;s name appears at the top and full profile at the bottom of the blog.
              </small>
            </label>

            <label className="na-admin-field">
              <span>Author display name</span>
              <input
                placeholder="Enter author name"
                value={draft.author}
                onChange={(event) => update('author', event.target.value)}
              />
            </label>

            <label className="na-admin-field">
              <span>Publish date</span>
              <input
                type="date"
                value={draft.date}
                onChange={(event) => update('date', event.target.value)}
              />
            </label>

            <label className="na-admin-field">
              <span>Read time</span>
              <input
                placeholder="5 min read"
                value={draft.readTime}
                onChange={(event) => update('readTime', event.target.value)}
              />
            </label>

            <div className="na-admin-field na-admin-field-wide">
              <span>Author image (optional override or upload)</span>
              <div className="na-admin-photo-editor">
                <div className="na-admin-avatar-preview-box">
                  {isDisplayableImage(draft.authorImage) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={draft.authorImage}
                      alt={draft.author || 'Author photo'}
                    />
                  ) : (
                    <span>No photo</span>
                  )}
                </div>
                <div className="na-admin-photo-controls">
                  <div className="na-admin-author-img-row">
                    <input
                      placeholder="Auto-filled from selected user, or upload / paste URL..."
                      value={draft.authorImage}
                      onChange={(event) => update('authorImage', event.target.value)}
                    />
                    <label className="na-admin-button na-admin-button-secondary">
                      {uploadingAuthorImage ? (
                        <LoaderCircle className="na-admin-spinner" size={16} />
                      ) : (
                        <ImagePlus size={16} aria-hidden="true" />
                      )}
                      <span>
                        {uploadingAuthorImage ? 'Uploading...' : 'Upload author photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*,.webp"
                        hidden
                        onChange={(event) => void handleAuthorImagePick(event)}
                      />
                    </label>
                  </div>
                  {selectedAuthorUser ? (
                    <small>
                      Linked profile:{' '}
                      <strong>{selectedAuthorUser.name || selectedAuthorUser.email}</strong>
                      {selectedAuthorUser.designation
                        ? ` · ${selectedAuthorUser.designation}`
                        : ''}
                      {selectedAuthorUser.linkedin ||
                      selectedAuthorUser.instagram ||
                      selectedAuthorUser.facebook
                        ? ' · Social links ready'
                        : ' · Add bio & social links in Users'}
                    </small>
                  ) : (
                    <small>
                      Select a user above to attach their LinkedIn, Instagram, Facebook &amp; About profile, or upload an author photo directly here.
                    </small>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Cover photo</h2>
              <p>Upload a cover photo to Supabase Storage or paste an image URL.</p>
            </div>
            <label className="na-admin-button na-admin-button-secondary">
              {uploadingImage ? (
                <LoaderCircle className="na-admin-spinner" size={16} />
              ) : (
                <ImagePlus size={16} aria-hidden="true" />
              )}
              <span>{uploadingImage ? 'Uploading...' : 'Upload photo'}</span>
              <input
                type="file"
                accept="image/*,.webp"
                hidden
                onChange={(event) => void handleFormImagePick(event)}
              />
            </label>
          </div>

          <div className="na-admin-photo-editor">
            <div className="na-admin-photo-preview-box">
              {isDisplayableImage(draft.image) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={draft.image} alt={draft.title || 'Cover photo preview'} />
              ) : (
                <span>No cover photo selected</span>
              )}
            </div>

            <div className="na-admin-photo-controls">
              <label className="na-admin-field">
                <span>Image path or URL</span>
                <input
                  placeholder="/images/blog-strategy.webp"
                  value={draft.image}
                  onChange={(event) => update('image', event.target.value)}
                />
                <small>
                  Uploaded photos are stored in Supabase Storage and linked here automatically.
                </small>
              </label>
            </div>
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Summary &amp; opening paragraphs</h2>
              <p>Excerpt shows on blog cards; intro paragraphs appear right below the header.</p>
            </div>
          </div>
          <div className="na-admin-editor-grid">
            <label className="na-admin-field na-admin-field-wide">
              <span>Excerpt</span>
              <textarea
                rows={3}
                placeholder="Short 1–2 sentence summary shown on blog listing cards..."
                value={draft.excerpt}
                onChange={(event) => update('excerpt', event.target.value)}
              />
            </label>
            <label className="na-admin-field na-admin-field-wide">
              <span>Introduction paragraphs</span>
              <textarea
                rows={5}
                placeholder="Write opening paragraphs..."
                value={draft.content.join('\n\n')}
                onChange={(event) =>
                  update('content', event.target.value.split(/\n+/))
                }
              />
              <small>Press Enter for a new paragraph.</small>
            </label>
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>SEO Metadata (Hidden on page — Inspect &amp; Google only)</h2>
              <p>
                Visible in browser Inspect (<code>&lt;meta&gt;</code> tags &amp; JSON-LD) and Google search snippets, not shown inside the blog article body.
              </p>
            </div>
          </div>
          <div className="na-admin-editor-grid">
            <label className="na-admin-field na-admin-field-wide">
              <span>SEO Meta Title</span>
              <input
                maxLength={120}
                placeholder="Optional custom search title (defaults to Blog Title)"
                value={draft.metaTitle}
                onChange={(event) => update('metaTitle', event.target.value)}
              />
            </label>
            <label className="na-admin-field na-admin-field-wide">
              <span>SEO Meta Description (Hidden from readers, shown in Inspect &amp; Search)</span>
              <textarea
                rows={3}
                maxLength={320}
                placeholder="Write a 140–160 character SEO description with primary keywords (defaults to Excerpt if blank)..."
                value={draft.metaDescription}
                onChange={(event) => update('metaDescription', event.target.value)}
              />
              <small>
                Renders in <code>&lt;meta name=&quot;description&quot;&gt;</code> and search results without displaying visually on the blog page.
              </small>
            </label>
            <label className="na-admin-field na-admin-field-wide">
              <span>SEO Keywords (Comma-separated)</span>
              <input
                placeholder="e.g. SEO services in Indore, digital marketing agency India, Google Ads ROI, NextAd"
                value={draft.seoKeywords}
                onChange={(event) => update('seoKeywords', event.target.value)}
              />
              <small>
                Renders in <code>&lt;meta name=&quot;keywords&quot;&gt;</code> and <code>BlogPosting</code> schema in page source / Inspect.
              </small>
            </label>
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Article sections</h2>
              <p>Add structured headings, body paragraphs, and optional bullet lists.</p>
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
                      draft.sections.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                  aria-label={`Remove section ${index + 1}`}
                >
                  <X size={16} />
                </button>
                <label className="na-admin-field">
                  <span>Section heading</span>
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
                  <small>Press Enter for a new paragraph.</small>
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
                  <small>Write one bullet point per line.</small>
                </label>
              </fieldset>
            ))}
            {!draft.sections.length && (
              <p className="na-admin-empty-hint">
                No article sections yet. Click &ldquo;Add section&rdquo; to build structured headings.
              </p>
            )}
          </div>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Key takeaway</h2>
              <p>Optional highlight box shown near the end of the article.</p>
            </div>
          </div>
          <label className="na-admin-field">
            <span>Key takeaway</span>
            <textarea
              rows={2}
              placeholder="e.g. Pair local intent with measurable conversion tracking..."
              value={draft.keyTakeaway}
              onChange={(event) => update('keyTakeaway', event.target.value)}
            />
          </label>
        </section>

        <section className="na-admin-editor-section">
          <div className="na-admin-form-heading">
            <div>
              <h2>Frequently asked questions</h2>
              <p>Questions and answers shown at the bottom of the blog post.</p>
            </div>
            <button
              className="na-admin-button na-admin-button-secondary"
              type="button"
              onClick={() =>
                update('faqs', [...draft.faqs, { question: '', answer: '' }])
              }
            >
              <Plus size={15} /> Add FAQ
            </button>
          </div>
          <div className="na-admin-repeat-list">
            {draft.faqs.map((faq, index) => (
              <fieldset className="na-admin-repeat-item" key={`faq-${index}`}>
                <legend>Question {index + 1}</legend>
                <button
                  className="na-admin-remove-button"
                  type="button"
                  onClick={() =>
                    update(
                      'faqs',
                      draft.faqs.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                  aria-label={`Remove question ${index + 1}`}
                >
                  <X size={16} />
                </button>
                <label className="na-admin-field">
                  <span>Question</span>
                  <input
                    value={faq.question}
                    onChange={(event) =>
                      updateFAQ(index, { question: event.target.value })
                    }
                  />
                </label>
                <label className="na-admin-field">
                  <span>Answer</span>
                  <textarea
                    rows={3}
                    value={faq.answer}
                    onChange={(event) =>
                      updateFAQ(index, { answer: event.target.value })
                    }
                  />
                </label>
              </fieldset>
            ))}
            {!draft.faqs.length && (
              <p className="na-admin-empty-hint">
                No FAQs yet. This section stays hidden until you add questions.
              </p>
            )}
          </div>
        </section>

        <div className="na-admin-form-footer na-admin-service-form-footer na-admin-blog-publish-footer">
          <div className="na-admin-publish-controls">
            <div className="na-admin-publish-modes" role="radiogroup" aria-label="Publishing option">
              <button
                type="button"
                role="radio"
                aria-checked={publishMode === 'published'}
                className={`na-admin-publish-mode-btn${publishMode === 'published' ? ' is-active is-published' : ''}`}
                onClick={() => {
                  setPublishMode('published')
                  update('published', true)
                  update('status', 'published')
                }}
              >
                <Check size={14} aria-hidden="true" />
                Publish now
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={publishMode === 'scheduled'}
                className={`na-admin-publish-mode-btn${publishMode === 'scheduled' ? ' is-active is-scheduled' : ''}`}
                onClick={() => {
                  setPublishMode('scheduled')
                  update('published', false)
                  update('status', 'scheduled')
                  if (!scheduleInput) {
                    setScheduleInput(defaultScheduleLocalValue())
                  }
                }}
              >
                <CalendarClock size={14} aria-hidden="true" />
                Schedule for later
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={publishMode === 'unpublished'}
                className={`na-admin-publish-mode-btn${publishMode === 'unpublished' ? ' is-active' : ''}`}
                onClick={() => {
                  setPublishMode('unpublished')
                  update('published', false)
                  update('status', 'unpublished')
                }}
              >
                Save as draft
              </button>
            </div>

            {publishMode === 'scheduled' && (
              <div className="na-admin-schedule-box">
                <label className="na-admin-schedule-field">
                  <span>Auto-publish date &amp; time</span>
                  <input
                    type="datetime-local"
                    required
                    value={scheduleInput}
                    onChange={(event) => setScheduleInput(event.target.value)}
                  />
                </label>
                {scheduleInput && datetimeLocalInputToIso(scheduleInput) && (
                  <small className="na-admin-schedule-hint">
                    <Clock size={12} aria-hidden="true" />
                    Will auto-publish on{' '}
                    <strong>
                      {formatScheduledDateTime(datetimeLocalInputToIso(scheduleInput))} IST
                    </strong>
                  </small>
                )}
              </div>
            )}
          </div>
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
              ) : publishMode === 'scheduled' ? (
                <CalendarClock size={16} aria-hidden="true" />
              ) : (
                <Save size={16} aria-hidden="true" />
              )}
              {saving
                ? 'Saving'
                : publishMode === 'scheduled'
                  ? selectedId === null
                    ? 'Schedule post'
                    : 'Update schedule'
                  : publishMode === 'unpublished'
                    ? 'Save draft'
                    : selectedId === null
                      ? 'Publish post'
                      : 'Save changes'}
            </button>
          </div>
        </div>
      </form>
    </main>
  )
}
