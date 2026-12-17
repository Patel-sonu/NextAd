import type { AdminViewServerProps } from 'payload'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import { getAllAdminUsersList, type AdminUserRecord } from '@/src/lib/authors'
import {
  computeBlogStats,
  getAllAdminBlogCategories,
  getAllAdminBlogPosts,
} from '@/src/lib/blogPosts'
import AdminWorkspace from './AdminWorkspace'
import BlogAdminView from './BlogAdminView'

export default async function BlogAdminViewServer({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  await requireActiveAdminPage(initPageResult.req.user)

  let initialPosts: Awaited<ReturnType<typeof getAllAdminBlogPosts>> = []
  let initialCategories: Awaited<ReturnType<typeof getAllAdminBlogCategories>> = []
  let initialAuthors: AdminUserRecord[] = []
  try {
    ;[initialPosts, initialCategories, initialAuthors] = await Promise.all([
      getAllAdminBlogPosts(),
      getAllAdminBlogCategories(),
      getAllAdminUsersList(),
    ])
  } catch {
    initialPosts = []
    initialCategories = []
    initialAuthors = []
  }

  const initialStats = computeBlogStats(initialPosts)

  return (
    <AdminWorkspace>
      <BlogAdminView
        initialPosts={initialPosts}
        initialCategories={initialCategories}
        initialStats={initialStats}
        initialAuthors={initialAuthors}
      />
    </AdminWorkspace>
  )
}
