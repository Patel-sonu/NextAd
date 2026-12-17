import {
  getActiveBlogCategoryGroups,
  getPublishedBlogPosts,
} from '@/src/lib/blogPosts'

export const dynamic = 'force-dynamic'

export async function GET() {
  const [posts, categoryGroups] = await Promise.all([
    getPublishedBlogPosts(),
    getActiveBlogCategoryGroups(),
  ])

  return Response.json(
    { posts, categoryGroups },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  )
}
