// "My First Post!" -> "my-first-post"
export function slugify(text, maxLength = 80) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength)
    .replace(/-+$/, '')
}

function randomSuffix() {
  // getRandomValues works on plain-HTTP addresses too, unlike crypto.randomUUID.
  const bytes = crypto.getRandomValues(new Uint8Array(4))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

// "My First Post!" -> "my-first-post-3f9a1c2b"
export function generateSlug(title) {
  // The random suffix keeps post slugs unique (the slug column has a unique index).
  return `${slugify(title) || 'post'}-${randomSuffix()}`
}