export const CONSENT_STORAGE_KEY = 'fonestack-consent-v1'

export type ConsentPreference = {
  version: 1
  analytics: boolean
  updatedAt: string
}

export function parseConsentPreference(value: string | null): ConsentPreference | null {
  if (!value) return null

  try {
    const parsed: unknown = JSON.parse(value)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'version' in parsed &&
      parsed.version === 1 &&
      'analytics' in parsed &&
      typeof parsed.analytics === 'boolean' &&
      'updatedAt' in parsed &&
      typeof parsed.updatedAt === 'string'
    ) {
      return {
        version: 1,
        analytics: parsed.analytics,
        updatedAt: parsed.updatedAt,
      }
    }
  } catch (error) {
    console.error('Unable to read saved consent preferences.', error)
  }

  return null
}

export function isAnalyticsExcludedRoute(pathname: string) {
  return ['/admin', '/invoice'].some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  )
}
