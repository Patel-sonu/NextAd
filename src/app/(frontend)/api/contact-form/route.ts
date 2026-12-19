import {
  getContactFormSettings,
  getPublicContactDetails,
} from '@/src/lib/inquiries'

export const dynamic = 'force-dynamic'

export async function GET() {
  const [settings, contact] = await Promise.all([
    getContactFormSettings(),
    getPublicContactDetails(),
  ])
  return Response.json(
    {
      serviceFieldLabel: settings.serviceFieldLabel,
      serviceOptions: settings.serviceOptions.filter((opt) => opt.active),
      customFields: settings.customFields.filter((field) => field.active),
      contact,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
