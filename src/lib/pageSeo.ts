import { cache } from 'react'
import config from '@payload-config'
import { getPayload } from 'payload'
import {
  normalizeSeoPath,
  parsePageSeoMap,
  type PageSeoMap,
  type PageSeoOverride,
} from '@/data/pageSeo'

export const getPageSeoMap = cache(async (): Promise<PageSeoMap> => {
  try {
    const payload = await getPayload({ config })
    const doc = (await payload.findGlobal({
      slug: 'page-seo',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    return parsePageSeoMap(doc?.entries)
  } catch {
    return {}
  }
})

export async function getPageSeo(
  path: string,
): Promise<PageSeoOverride | undefined> {
  const normalized = normalizeSeoPath(path)
  if (!normalized) return undefined
  const map = await getPageSeoMap()
  return map[normalized]
}
