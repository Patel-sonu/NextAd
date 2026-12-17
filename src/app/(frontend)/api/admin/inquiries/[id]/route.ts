import config from '@payload-config'
import { getPayload } from 'payload'
import { parseContactInquiry, type ContactInquiryStatus } from '@/data/contactForm'
import { requireActiveAdminRequest } from '@/src/lib/adminAuth'

export const dynamic = 'force-dynamic'

const VALID_STATUSES = new Set<ContactInquiryStatus>([
  'new',
  'contacted',
  'resolved',
  'archived',
])

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  const body = (await request.json().catch(() => null)) as {
    status?: string
    notes?: string
  } | null

  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const payload = await getPayload({ config })
  const existing = await payload
    .findByID({
      collection: 'contact-inquiries',
      id,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)

  if (!existing) {
    return Response.json({ error: 'Inquiry not found.' }, { status: 404 })
  }

  const updateData: Record<string, unknown> = {}
  if (typeof body.status === 'string' && VALID_STATUSES.has(body.status as ContactInquiryStatus)) {
    updateData.status = body.status
  }
  if (typeof body.notes === 'string') {
    updateData.notes = body.notes.trim()
  }

  const updated = await payload.update({
    collection: 'contact-inquiries',
    id,
    data: updateData,
    overrideAccess: true,
  })

  return Response.json({
    inquiry: parseContactInquiry(updated as unknown as Record<string, unknown>),
    message: 'Inquiry updated.',
  })
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  const payload = await getPayload({ config })

  const updated = await payload
    .update({
      collection: 'contact-inquiries',
      id,
      data: { status: 'archived' },
      overrideAccess: true,
    })
    .catch(() => null)

  if (!updated) {
    return Response.json({ error: 'Inquiry not found.' }, { status: 404 })
  }

  return Response.json({
    inquiry: parseContactInquiry(updated as unknown as Record<string, unknown>),
    message: 'Inquiry moved to Archived.',
  })
}
