import { getAboutUsContent } from '@/src/lib/aboutUs'

export const dynamic = 'force-dynamic'

export async function GET() {
  const aboutUs = await getAboutUsContent()
  return Response.json(aboutUs)
}
