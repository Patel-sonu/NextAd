import { getContactFormSettings } from '@/src/lib/inquiries'

export const dynamic = 'force-dynamic'

export async function GET() {
  const settings = await getContactFormSettings()
  return Response.json(
    {
      serviceFieldLabel: settings.serviceFieldLabel,
      serviceOptions: settings.serviceOptions.filter((opt) => opt.active),
      customFields: settings.customFields.filter((field) => field.active),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
