// Small, dependency-free helpers shared across the app.

/**
 * Generate a URL-friendly username from a display name, with a random
 * numeric suffix to reduce collisions, e.g. "John Doe" -> "john_doe_42".
 */
export function generateUsername(displayName) {
  const base = (displayName || 'user')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s_]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 20)
    .replace(/^_|_$/g, '')
  const suffix = Math.floor(10 + Math.random() * 90) // 10–99
  return `${base || 'user'}_${suffix}`
}

/** Strip HTML tags and collapse whitespace to a plain-text excerpt. */
export function stripHtml(html) {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim()
}

/** Plain-text excerpt of `html`, truncated to `max` chars with an ellipsis. */
export function excerpt(html, max = 150) {
  const text = stripHtml(html)
  if (text.length <= max) return text
  return text.slice(0, max).trimEnd() + '…'
}

/** Relative time string: "just now", "3 hours ago", "2 days ago", etc. */
export function relativeTime(date) {
  if (!date) return ''
  const then = date instanceof Date ? date : date.toDate ? date.toDate() : new Date(date)
  const seconds = Math.floor((Date.now() - then.getTime()) / 1000)

  if (seconds < 45) return 'just now'
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [name, secs] of units) {
    const value = Math.floor(seconds / secs)
    if (value >= 1) return `${value} ${name}${value > 1 ? 's' : ''} ago`
  }
  return 'just now'
}

/** Format a date as "June 11, 2026". */
export function formatDate(date) {
  if (!date) return ''
  const d = date instanceof Date ? date : date.toDate ? date.toDate() : new Date(date)
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

/** Validate a username: 3–20 chars, lowercase letters/numbers/underscores. */
export function isValidUsername(username) {
  return /^[a-z0-9_]{3,20}$/.test(username)
}

/** Normalize a raw tag: lowercase, trimmed, spaces -> hyphens. */
export function normalizeTag(tag) {
  return tag
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}
