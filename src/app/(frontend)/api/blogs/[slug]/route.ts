import {
  getActiveBlogCategoryGroups,
  getPublishedBlogPostBySlug,
  getPublishedBlogPosts,
} from '@/src/lib/blogPosts'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params
  const [post, allPosts, categoryGroups] = await Promise.all([
    getPublishedBlogPostBySlug(slug),
    getPublishedBlogPosts(),
    getActiveBlogCategoryGroups(),
  ])

  if (!post) {
    return Response.json({ error: 'Blog post not found.' }, { status: 404 })
  }

  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) =>
      a.categoryGroup === post.categoryGroup &&
      b.categoryGroup !== post.categoryGroup
        ? -1
        : 0,
    )
    .slice(0, 3)

  return Response.json(
    { post, relatedPosts, categoryGroups },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  )
}
