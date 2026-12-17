const DEFAULT_WIDTH = 1200
const DEFAULT_HEIGHT = 750

async function normalizeToStandardWebP(
  file: File,
  targetWidth = DEFAULT_WIDTH,
  targetHeight = DEFAULT_HEIGHT,
): Promise<File> {
  if (file.type === 'image/svg+xml') {
    return file
  }

  return await new Promise<File>((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new window.Image()

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = targetWidth
        canvas.height = targetHeight
        const ctx = canvas.getContext('2d')

        if (!ctx || !img.width || !img.height) {
          URL.revokeObjectURL(objectUrl)
          resolve(file)
          return
        }

        const targetRatio = targetWidth / targetHeight
        const sourceRatio = img.width / img.height
        let sx = 0
        let sy = 0
        let sWidth = img.width
        let sHeight = img.height

        if (sourceRatio > targetRatio) {
          sWidth = Math.round(img.height * targetRatio)
          sx = Math.round((img.width - sWidth) / 2)
        } else if (sourceRatio < targetRatio) {
          sHeight = Math.round(img.width / targetRatio)
          sy = Math.round((img.height - sHeight) / 2)
        }

        ctx.drawImage(
          img,
          sx,
          sy,
          sWidth,
          sHeight,
          0,
          0,
          targetWidth,
          targetHeight,
        )

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl)
            if (!blob) {
              resolve(file)
              return
            }
            const baseName = file.name.replace(/\.[^.]+$/, '') || 'image'
            resolve(new File([blob], `${baseName}.webp`, { type: 'image/webp' }))
          },
          'image/webp',
          0.88,
        )
      } catch {
        URL.revokeObjectURL(objectUrl)
        resolve(file)
      }
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(file)
    }

    img.src = objectUrl
  })
}

export async function uploadImageToMedia(
  file: File,
  altText?: string,
  options?: { normalizeSize?: boolean; width?: number; height?: number },
): Promise<string> {
  const isImage =
    file.type.startsWith('image/') ||
    /\.(webp|png|jpe?g|gif|avif|svg)$/i.test(file.name)
  if (!isImage) {
    throw new Error('Please select a valid image file (WebP, PNG, JPG, AVIF).')
  }

  const shouldNormalize = options?.normalizeSize !== false
  const uploadFile = shouldNormalize
    ? await normalizeToStandardWebP(
        file,
        options?.width ?? DEFAULT_WIDTH,
        options?.height ?? DEFAULT_HEIGHT,
      )
    : file

  const formData = new FormData()
  formData.append('file', uploadFile)
  formData.append(
    '_payload',
    JSON.stringify({
      alt: (altText || file.name.replace(/\.[^.]+$/, '') || 'Uploaded image').trim(),
    }),
  )

  const response = await fetch('/api/media', {
    method: 'POST',
    credentials: 'same-origin',
    body: formData,
  })

  const result = (await response.json().catch(() => null)) as {
    doc?: { url?: string; filename?: string }
    errors?: { message?: string }[]
    message?: string
  } | null

  if (!response.ok) {
    throw new Error(
      result?.errors?.[0]?.message ??
        result?.message ??
        'Could not upload image to Supabase Storage.',
    )
  }

  const url =
    result?.doc?.url ||
    (result?.doc?.filename
      ? `/api/media/file/${encodeURIComponent(result.doc.filename)}`
      : '')

  if (!url) {
    throw new Error('Upload succeeded but no media URL was returned.')
  }

  return url
}

export async function uploadBlogImageToMedia(
  file: File,
  altText?: string,
): Promise<string> {
  return uploadImageToMedia(file, altText, { normalizeSize: true })
}

export async function uploadAvatarImageToMedia(
  file: File,
  altText?: string,
): Promise<string> {
  return uploadImageToMedia(file, altText, {
    normalizeSize: true,
    width: 480,
    height: 480,
  })
}
