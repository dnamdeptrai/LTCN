export function errorMessage(error: unknown, fallback: string) {
  if (typeof error !== 'object' || error === null) return fallback

  const message = 'message' in error && typeof error.message === 'string' ? error.message : ''
  if (!message) return fallback

  const details = 'details' in error && typeof error.details === 'string' ? error.details : ''
  const hint = 'hint' in error && typeof error.hint === 'string' ? error.hint : ''
  const code = 'code' in error && typeof error.code === 'string' ? `(${error.code})` : ''
  const description = [message, details, hint, code].filter(Boolean).join(' — ')
  return description || (error instanceof Error ? error.message : fallback)
}
