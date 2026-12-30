import { cache } from 'react'
import config from '@payload-config'
import { getPayload } from 'payload'
import { DEFAULT_ABOUT_US_CONTENT, type AboutUsData } from './aboutUsDefaults'

export { DEFAULT_ABOUT_US_CONTENT, type AboutUsData }

export const getAboutUsContent = cache(async (): Promise<AboutUsData> => {
  try {
    const payload = await getPayload({ config })
    const doc = (await payload.findGlobal({
      slug: 'about-us',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    const title =
      typeof doc?.title === 'string' && doc.title.trim()
        ? doc.title.trim()
        : DEFAULT_ABOUT_US_CONTENT.title
    const description =
      typeof doc?.description === 'string' && doc.description.trim()
        ? doc.description.trim()
        : DEFAULT_ABOUT_US_CONTENT.description

    return { title, description }
  } catch {
    return DEFAULT_ABOUT_US_CONTENT
  }
})
