import Image from 'next/image'
import { normalizeLegacyImagePath } from '@/data/cmsBlog'

/**
 * Returns true when Next.js Image Optimization can safely fetch and optimize `src`
 * according to `images.localPatterns` and `images.remotePatterns` in next.config.js.
 */
function isOptimizableImageSrc(src: string): boolean {
  if (!src) return false
  if (src.startsWith('/images/') || src.startsWith('/api/media/file/')) {
    return !src.toLowerCase().endsWith('.svg')
  }
  if (src.startsWith('data:') || src.startsWith('blob:')) return false
  try {
    const parsed = new URL(src)
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname.endsWith('.supabase.co')
    )
  } catch {
    return false
  }
}

export default function SmartMediaImage({
  src,
  alt,
  fill,
  width,
  height,
  priority,
  sizes,
  className = '',
}: {
  src: string
  alt: string
  fill?: boolean
  width?: number
  height?: number
  priority?: boolean
  sizes?: string
  className?: string
}) {
  const resolvedSrc = normalizeLegacyImagePath(src)
  const unoptimized = !isOptimizableImageSrc(resolvedSrc)

  if (fill) {
    return (
      <Image
        src={resolvedSrc}
        alt={alt}
        fill
        priority={priority}
        decoding={priority ? 'sync' : 'async'}
        unoptimized={unoptimized}
        sizes={sizes ?? '100vw'}
        className={className}
      />
    )
  }

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      width={width ?? 1200}
      height={height ?? 750}
      priority={priority}
      unoptimized={unoptimized}
      sizes={sizes ?? '100vw'}
      className={className}
    />
  )
}
