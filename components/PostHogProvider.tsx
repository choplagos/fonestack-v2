'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { setAnalyticsConsent, track } from '@/lib/analytics'
import { useConsent } from '@/components/ConsentProvider'
import { isAnalyticsExcludedRoute } from '@/lib/consent'

export default function PostHogProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { analyticsAllowed } = useConsent()
  const lastPageView = useRef<string | null>(null)

  useEffect(() => {
    if (!analyticsAllowed || isAnalyticsExcludedRoute(pathname ?? '')) {
      setAnalyticsConsent(false)
      lastPageView.current = null
      return
    }

    let cancelled = false
    let handleClick: ((event: MouseEvent) => void) | null = null

    void import('posthog-js').then(({ default: posthog }) => {
      if (cancelled) return

      const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
      if (!key) return

      if (!posthog.__loaded) {
        posthog.init(key, {
          api_host: '/ingest',
          ui_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.posthog.com',
          capture_pageview: false,
          person_profiles: 'identified_only',
          autocapture: false,
          disable_session_recording: false,
          session_recording: {
            maskAllInputs: true,
            maskTextSelector: '[data-ph-sensitive]',
            blockSelector: '[data-ph-no-capture]',
          },
        })
      }

      setAnalyticsConsent(true)

      if (lastPageView.current !== pathname) {
        posthog.capture('$pageview', { $current_url: window.location.href })
        lastPageView.current = pathname
      }

      handleClick = (event: MouseEvent) => {
        if (!(event.target instanceof Element)) return

        const link = event.target.closest('a')
        if (!link) return

        if (link.href.includes('wa.me')) {
          const product = link.closest<HTMLElement>('[data-analytics-model]')
          const model = link.dataset.analyticsModel ?? product?.dataset.analyticsModel
          const brand = link.dataset.analyticsBrand ?? product?.dataset.analyticsBrand

          track('whatsapp_click', {
            page: window.location.pathname,
            ...(model ? { model } : {}),
            ...(brand ? { brand } : {}),
          })
        }

        if (/\bbook a repair\b/i.test(link.textContent ?? '')) {
          track('repair_click')
        }
      }

      document.addEventListener('click', handleClick, true)
    })

    return () => {
      cancelled = true
      if (handleClick) document.removeEventListener('click', handleClick, true)
    }
  }, [analyticsAllowed, pathname])

  return children
}
