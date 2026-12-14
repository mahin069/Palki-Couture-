import crypto from 'node:crypto'

/** A human-friendly, unique order number, e.g. PC-8F3K2Q7D. */
export function generateOrderNumber() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let suffix = ''
  const bytes = crypto.randomBytes(8)
  for (let i = 0; i < 8; i += 1) {
    suffix += alphabet[bytes[i] % alphabet.length]
  }
  return `PC-${suffix}`
}

/** Turns a name into a URL-safe slug. */
export function slugify(input) {
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

/** Ensures a slug is unique by appending an incrementing suffix if needed. */
export async function uniqueSlug(model, base, excludeId) {
  let slug = slugify(base)
  let candidate = slug
  let counter = 1
  // Loop is bounded in practice; collisions only occur on genuine duplicates.
  for (;;) {
    const existing = await model.findFirst({
      where: excludeId ? { slug: candidate, NOT: { id: excludeId } } : { slug: candidate },
      select: { id: true },
    })
    if (!existing) return candidate
    counter += 1
    candidate = `${slug}-${counter}`
  }
}

export const randomToken = () => crypto.randomBytes(32).toString('hex')
