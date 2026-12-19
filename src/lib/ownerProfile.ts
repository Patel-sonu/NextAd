import { cache } from 'react'
import config from '@payload-config'
import { getPayload } from 'payload'
import {
  defaultOwnerProfile,
  parseOwnerProfile,
  type OwnerProfileData,
} from '@/data/ownerProfile'

export const getOwnerProfile = cache(async (): Promise<OwnerProfileData> => {
  try {
    const payload = await getPayload({ config })
    const doc = await payload.findGlobal({
      slug: 'owner-profile',
      depth: 0,
      overrideAccess: true,
    })

    return parseOwnerProfile(doc as unknown as Record<string, unknown>)
  } catch {
    return defaultOwnerProfile
  }
})
