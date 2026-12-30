import config from '@payload-config'
import { getPayload } from 'payload'
import { requireActiveAdminRequest } from '@/src/lib/adminAuth'
import { getAboutUsContent } from '@/src/lib/aboutUs'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const content = await getAboutUsContent()
  return Response.json(content, { headers: { 'Cache-Control': 'no-store' } })
}

export async function PATCH(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as {
    title?: unknown
    description?: unknown
  } | null

  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const description =
    typeof body.description === 'string' ? body.description.trim() : ''

  if (!title) {
    return Response.json({ error: 'Title is required.' }, { status: 400 })
  }

  if (title.length > 180) {
    return Response.json(
      { error: 'Title must be 180 characters or fewer.' },
      { status: 400 },
    )
  }

  if (!description) {
    return Response.json({ error: 'Description is required.' }, { status: 400 })
  }

  if (description.length > 1500) {
    return Response.json(
      { error: 'Description must be 1500 characters or fewer.' },
      { status: 400 },
    )
  }

  try {
    const payload = await getPayload({ config })
    await payload.updateGlobal({
      slug: 'about-us',
      data: { title, description },
      overrideAccess: true,
    })

    return Response.json({
      title,
      description,
      message: 'About Us updated successfully.',
    })
  } catch (err) {
    console.error('[api/admin/about-us] Failed to save About Us global:', err)
    const detail = err instanceof Error ? err.message : String(err)
    const needsRestart =
      /not found|does not exist|relation .*about_us/i.test(detail)
    return Response.json(
      {
        error: needsRestart
          ? 'The About Us database table is not initialized yet. Please restart the server so Payload syncs the schema, then try saving again.'
          : `Could not save About Us content: ${detail}`,
      },
      { status: 500 },
    )
  }
}
