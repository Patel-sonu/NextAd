import { cache } from 'react'
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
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

/**
 * Dynamically removes deleted or renamed URL entries from the `page-seo` global
 * so stale URLs never remain stored in the database after content removal.
 */
export async function removePageSeoEntries(
  rawPaths: Array<string | undefined | null>,
  payloadInstance?: Payload,
): Promise<void> {
  const targets = Array.from(
    new Set(
      rawPaths
        .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
        .map((value) => normalizeSeoPath(value))
        .filter(Boolean),
    ),
  )

  if (targets.length === 0) return

  try {
    const payload = payloadInstance ?? (await getPayload({ config }))
    const doc = (await payload.findGlobal({
      slug: 'page-seo',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    const current = parsePageSeoMap(doc?.entries)
    let changed = false

    for (const target of targets) {
      if (target in current) {
        delete current[target]
        changed = true
      }
    }

    if (changed) {
      await payload.updateGlobal({
        slug: 'page-seo',
        data: { entries: current },
        overrideAccess: true,
      })
    }
  } catch {
    // Never block content deletion/update if the page-seo table isn't initialized yet.
  }
}
