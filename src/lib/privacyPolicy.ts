import { cache } from 'react'
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import {
  defaultPrivacyPolicy,
  parsePrivacyPolicy,
  type PrivacyPolicyData,
} from '@/data/privacyPolicy'

let privacySeedChecked = false

async function ensureDefaultPrivacySeeded(payload: Payload): Promise<void> {
  if (privacySeedChecked) return
  try {
    const existing = (await payload.findGlobal({
      slug: 'privacy-policy',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    if (Array.isArray(existing?.sections) && existing.sections.length > 0) {
      privacySeedChecked = true
      return
    }

    const siteState = (await payload.findGlobal({
      slug: 'site-state',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    if (siteState?.defaultPrivacySeeded) {
      privacySeedChecked = true
      return
    }

    await payload.updateGlobal({
      slug: 'privacy-policy',
      data: {
        lastUpdated: defaultPrivacyPolicy.lastUpdated,
        intro: defaultPrivacyPolicy.intro,
        sections: defaultPrivacyPolicy.sections,
      },
      overrideAccess: true,
    })

    await payload.updateGlobal({
      slug: 'site-state',
      data: { defaultPrivacySeeded: true },
      overrideAccess: true,
    })
    privacySeedChecked = true
  } catch {
    // Gracefully fall back if DB tables aren't ready yet.
  }
}

export const getPrivacyPolicy = cache(async (): Promise<PrivacyPolicyData> => {
  try {
    const payload = await getPayload({ config })
    await ensureDefaultPrivacySeeded(payload)

    const doc = (await payload.findGlobal({
      slug: 'privacy-policy',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    return parsePrivacyPolicy(doc)
  } catch {
    return defaultPrivacyPolicy
  }
})
