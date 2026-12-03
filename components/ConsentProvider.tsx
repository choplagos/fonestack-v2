'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  CONSENT_STORAGE_KEY,
  isAnalyticsExcludedRoute,
  parseConsentPreference,
  type ConsentPreference,
} from '@/lib/consent'

type ConsentContextValue = {
  analyticsAllowed: boolean
  openSettings: () => void
}

const ConsentContext = createContext<ConsentContextValue | null>(null)

export function useConsent() {
  const context = useContext(ConsentContext)
  if (!context) throw new Error('useConsent must be used within ConsentProvider.')
  return context
}

export default function ConsentProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ConsentPreference | null>(null)
  const [ready, setReady] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [draftAnalytics, setDraftAnalytics] = useState(false)
  const [storageError, setStorageError] = useState<string | null>(null)
  const pathname = usePathname()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    try {
      setPreference(parseConsentPreference(window.localStorage.getItem(CONSENT_STORAGE_KEY)))
    } catch (error) {
      console.error('Unable to access saved consent preferences.', error)
      setStorageError('Your browser could not load saved preferences. Analytics will remain off until you choose.')
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== CONSENT_STORAGE_KEY && event.key !== null) return
      setPreference(parseConsentPreference(event.key === null ? null : event.newValue))
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (settingsOpen && !dialog.open) dialog.showModal()
    if (!settingsOpen && dialog.open) dialog.close()
  }, [settingsOpen])

  const savePreference = useCallback((analytics: boolean) => {
    const nextPreference: ConsentPreference = {
      version: 1,
      analytics,
      updatedAt: new Date().toISOString(),
    }

    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(nextPreference))
      setStorageError(null)
    } catch (error) {
      console.error('Unable to save consent preferences.', error)
      setStorageError('Your choice applies for this visit, but your browser could not save it for next time.')
    }

    setPreference(nextPreference)
    setSettingsOpen(false)
  }, [])

  const openSettings = useCallback(() => {
    setDraftAnalytics(preference?.analytics ?? false)
    setSettingsOpen(true)
  }, [preference])

  const excludedRoute = isAnalyticsExcludedRoute(pathname ?? '')

  return (
    <ConsentContext.Provider
      value={{
        analyticsAllowed: preference?.analytics === true,
        openSettings,
      }}
    >
      {children}

      {ready && !excludedRoute && !preference && (
        <section
          aria-labelledby="cookie-consent-heading"
          className="fixed inset-x-4 bottom-4 z-[100] mx-auto max-w-3xl rounded-2xl border border-white/15 bg-[#111] p-5 text-white shadow-2xl sm:p-6"
        >
          <h2 id="cookie-consent-heading" className="text-lg font-semibold">
            Your privacy choices
          </h2>
          <p className="mt-2 text-sm leading-6 text-gray-300">
            Required storage keeps the site working. With your permission, Google Analytics and PostHog use
            analytics technologies, including session recordings, to understand site visits and improve the
            experience. You can change your choice at any time in Cookie settings. Read our{' '}
            <Link href="/privacy-policy" className="text-lime-400 underline">
              Privacy Policy
            </Link>
            .
          </p>
          {storageError && <p role="status" className="mt-3 text-sm text-amber-300">{storageError}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => savePreference(true)}
              className="rounded-lg bg-lime-400 px-4 py-2.5 text-sm font-semibold text-black hover:bg-lime-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400"
            >
              Accept analytics
            </button>
            <button
              type="button"
              onClick={() => savePreference(false)}
              className="rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400"
            >
              Reject optional
            </button>
            <button
              type="button"
              onClick={openSettings}
              className="rounded-lg px-4 py-2.5 text-sm font-semibold text-lime-400 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400"
            >
              Customize
            </button>
          </div>
        </section>
      )}

      {ready && (
        <dialog
          ref={dialogRef}
          aria-labelledby="cookie-settings-heading"
          onClose={() => setSettingsOpen(false)}
          className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-white/10 bg-[#111] p-0 text-white shadow-2xl backdrop:bg-black/70"
        >
          <div className="p-6">
            <h2 id="cookie-settings-heading" className="text-xl font-semibold">Cookie settings</h2>
            <p className="mt-2 text-sm leading-6 text-gray-300">
              Required site storage is always on. Choose whether to allow optional analytics from Google Analytics
              and PostHog. Analytics may use cookies, browser storage, and session recordings.
            </p>
            <div className="mt-5 space-y-4">
              <div className="flex items-start justify-between gap-5 rounded-xl border border-white/10 p-4">
                <div>
                  <h3 className="font-medium">Required storage</h3>
                  <p className="mt-1 text-sm leading-5 text-gray-400">
                    Used for essential site functions and your saved consent choice.
                  </p>
                </div>
                <span className="shrink-0 pt-1 text-sm text-gray-400">Always on</span>
              </div>
              <label className="flex cursor-pointer items-start justify-between gap-5 rounded-xl border border-white/10 p-4">
                <span>
                  <span className="block font-medium">Analytics</span>
                  <span className="mt-1 block text-sm leading-5 text-gray-400">
                    Allows Google Analytics and PostHog to measure visits and improve the site.
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={draftAnalytics}
                  onChange={(event) => setDraftAnalytics(event.target.checked)}
                  className="mt-1 h-5 w-5 accent-lime-400"
                  aria-label="Allow optional analytics"
                />
              </label>
            </div>
            {storageError && <p role="status" className="mt-4 text-sm text-amber-300">{storageError}</p>}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => savePreference(draftAnalytics)}
                className="rounded-lg bg-lime-400 px-4 py-2.5 text-sm font-semibold text-black hover:bg-lime-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400"
              >
                Save choices
              </button>
            </div>
          </div>
        </dialog>
      )}

      {storageError && preference && !excludedRoute && (
        <p
          role="status"
          className="fixed bottom-4 left-4 z-[100] max-w-lg rounded-lg border border-amber-300/30 bg-[#111] px-4 py-3 text-sm text-amber-200 shadow-xl"
        >
          {storageError}
        </p>
      )}
    </ConsentContext.Provider>
  )
}
