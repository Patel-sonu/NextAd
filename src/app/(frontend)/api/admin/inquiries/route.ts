import { requireActiveAdminRequest } from '@/src/lib/adminAuth'
import { getAllContactInquiries } from '@/src/lib/inquiries'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const verified = await requireActiveAdminRequest(request)
  if (!verified) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const inquiries = await getAllContactInquiries()

  return Response.json({ inquiries }, { headers: { 'Cache-Control': 'no-store' } })
}
