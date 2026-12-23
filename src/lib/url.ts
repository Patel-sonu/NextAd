export function sanitizeHttpUrl(raw?: unknown): string {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
    return ''
  } catch {
    return ''
  }
}

export function sanitizeHref(raw?: unknown): string {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed
  }
  return sanitizeHttpUrl(trimmed)
}

const ALLOWED_GOOGLE_MAPS_HOSTS = new Set([
  'maps.google.com',
  'www.google.com',
  'google.com',
])

export function sanitizeGoogleMapsEmbedUrl(raw?: unknown): string {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''
  try {
    const parsed = new URL(trimmed)
    if (
      parsed.protocol === 'https:' &&
      ALLOWED_GOOGLE_MAPS_HOSTS.has(parsed.hostname.toLowerCase())
    ) {
      return parsed.toString()
    }
    return ''
  } catch {
    return ''
  }
}
