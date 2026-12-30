export interface AboutUsData {
  title: string
  description: string
}

export const DEFAULT_ABOUT_US_CONTENT: AboutUsData = {
  title: 'Your Growth-Focused Digital Partner in Indore.',
  description:
    "Good service. Low visibility? Let's fix the gap. NextAd was founded to help ambitious businesses move beyond inconsistent marketing and build a digital presence that actually converts.\n\nWe build a system, not just deliverables: clear strategy, purposeful creative, and accountable execution, with every decision tied to a measurable business objective.",
}

export function splitDescriptionParagraphs(description: string): string[] {
  return description
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

export function splitAboutHeadline(title: string): {
  lead: string
  accent: string
} {
  const normalized = title.trim().replace(/\s+/g, ' ')
  const lastSpace = normalized.lastIndexOf(' ')

  if (lastSpace === -1) {
    return { lead: '', accent: normalized }
  }

  return {
    lead: normalized.slice(0, lastSpace),
    accent: normalized.slice(lastSpace + 1),
  }
}

export function buildAboutMetaTitle(title: string): string {
  return title.replace(/\s+/g, ' ').trim().replace(/\.+$/, '')
}

export function buildAboutMetaDescription(
  description: string,
  maxLength = 160,
): string {
  const flattened = description.replace(/\s+/g, ' ').trim()
  if (flattened.length <= maxLength) return flattened

  const slice = flattened.slice(0, maxLength)
  const sentenceEnd = Math.max(
    slice.lastIndexOf('. '),
    slice.lastIndexOf('! '),
    slice.lastIndexOf('? '),
  )
  if (sentenceEnd >= 100) {
    return slice.slice(0, sentenceEnd + 1).trim()
  }

  const wordBoundary = slice.lastIndexOf(' ')
  const truncated = wordBoundary > 80 ? slice.slice(0, wordBoundary) : slice
  return `${truncated.replace(/[,:;.\s-]+$/, '')}…`
}
