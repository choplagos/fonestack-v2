'use client'

import { useEffect, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { track } from '@/lib/analytics'

export default function PostHogProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  useEffect(() => {
    if (pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/invoice' || pathname.startsWith('/invoice/')) {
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
          capture_pageview: 'history_change',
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
  }, [pathname])

  return children
}
