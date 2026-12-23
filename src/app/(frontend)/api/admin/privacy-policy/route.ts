import config from '@payload-config'
import { getPayload } from 'payload'
import { parsePrivacyPolicy } from '@/data/privacyPolicy'
import { requireActiveAdminRequest } from '@/src/lib/adminAuth'
import { getPrivacyPolicy } from '@/src/lib/privacyPolicy'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const policy = await getPrivacyPolicy()
  return Response.json({ policy }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function PATCH(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null

  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const parsed = parsePrivacyPolicy(body)
  if (!parsed.sections.length) {
    return Response.json(
      { error: 'Please include at least one Privacy Policy section.' },
      { status: 400 },
    )
  }

  const payload = await getPayload({ config })
  await payload.updateGlobal({
    slug: 'privacy-policy',
    data: {
      lastUpdated: parsed.lastUpdated,
      intro: parsed.intro,
      sections: parsed.sections,
    },
    overrideAccess: true,
  })

  await payload.updateGlobal({
    slug: 'site-state',
    data: { defaultPrivacySeeded: true },
    overrideAccess: true,
  })

  return Response.json({
    policy: parsed,
    message: 'Privacy Policy updated successfully.',
  })
}
