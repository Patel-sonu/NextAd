import config from '@payload-config'
import { getPayload } from 'payload'
import { parseOwnerProfile } from '@/data/ownerProfile'
import { getOwnerProfile } from '@/src/lib/ownerProfile'
import { isActiveAdminUser } from '@/src/lib/security'

export const dynamic = 'force-dynamic'

export async function GET() {
  const profile = await getOwnerProfile()
  return Response.json(profile, {
    headers: {
      'Cache-Control': 'no-store',
    },
  })
}

async function handleSave(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!isActiveAdminUser(user)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null
  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const parsed = parseOwnerProfile(body)
  if (!parsed.name.trim()) {
    return Response.json(
      { error: 'Founder / owner name is required.' },
      { status: 400 },
    )
  }

  const updated = await payload.updateGlobal({
    slug: 'owner-profile',
    data: parsed as unknown as Record<string, unknown>,
    overrideAccess: true,
  })

  return Response.json({
    result: parseOwnerProfile(updated as unknown as Record<string, unknown>),
    message: 'Owner profile saved.',
  })
}

export async function POST(request: Request) {
  return handleSave(request)
}

export async function PATCH(request: Request) {
  return handleSave(request)
}
