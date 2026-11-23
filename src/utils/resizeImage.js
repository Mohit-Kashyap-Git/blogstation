const MAX_WIDTH = 1600
const QUALITY = 0.82
const SKIP_BELOW_BYTES = 300 * 1024 // already small enough, so don't recompress

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

// Returns a (usually much smaller) File, or the original if resizing wouldn't help.
// Rejects if the browser can't decode the image.
export async function prepareCoverImage(file) {
  const bitmap = await createImageBitmap(file)

  try {
    const scale = Math.min(1, MAX_WIDTH / bitmap.width)
    if (scale === 1 && file.size <= SKIP_BELOW_BYTES) return file

    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)

    const context = canvas.getContext('2d')
    context.fillStyle = '#fff' // transparent areas would otherwise turn black in JPEG
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

    // Browsers that can't encode WebP silently return a PNG, so we check the result.
    let blob = await canvasToBlob(canvas, 'image/webp', QUALITY)
    if (!blob || blob.type !== 'image/webp') blob = await canvasToBlob(canvas, 'image/jpeg', QUALITY)

    if (!blob || blob.size >= file.size) return file // no gain, keep the original

    const extension = blob.type === 'image/webp' ? 'webp' : 'jpg'
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'cover'
    return new File([blob], `${baseName}.${extension}`, { type: blob.type })
  } finally {
    bitmap.close() // frees the decoded image's memory
  }
}