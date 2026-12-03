'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Script from 'next/script'
import { useConsent } from '@/components/ConsentProvider'
import { isAnalyticsExcludedRoute } from '@/lib/consent'

declare global {
  interface Window {
    dataLayer: unknown[][]
    gtag?: (...args: unknown[]) => void
    googleAnalyticsInitialized?: boolean
  }
}

const MEASUREMENT_ID = 'G-Z2SB1J9DFC'
const SCRIPT_ID = 'google-analytics-gtag'

function setAnalyticsDisabled(disabled: boolean) {
  Object.assign(window, { [`ga-disable-${MEASUREMENT_ID}`]: disabled })
}

export default function GoogleAnalytics() {
  const pathname = usePathname()
  const { analyticsAllowed } = useConsent()
  const lastPageView = useRef<string | null>(null)

  useEffect(() => {
    if (!pathname) return
    if (!analyticsAllowed || isAnalyticsExcludedRoute(pathname)) {
      setAnalyticsDisabled(true)
      if (window.googleAnalyticsInitialized && window.gtag) {
        window.gtag('consent', 'update', {
          analytics_storage: 'denied',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
        })
      }
      lastPageView.current = null
      return
    }

    setAnalyticsDisabled(false)
    window.dataLayer = window.dataLayer || []
    window.gtag ??= (...args: unknown[]) => window.dataLayer.push(args)

    if (!window.googleAnalyticsInitialized) {
      window.gtag('consent', 'default', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      })
      window.gtag('js', new Date())
      window.gtag('config', MEASUREMENT_ID, { send_page_view: false })
      window.googleAnalyticsInitialized = true
    }

    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })

    if (lastPageView.current !== pathname) {
      window.gtag('event', 'page_view', { page_path: pathname })
      lastPageView.current = pathname
    }
  }, [analyticsAllowed, pathname])

  if (!analyticsAllowed || isAnalyticsExcludedRoute(pathname ?? '')) return null

  return (
    <Script
      id={SCRIPT_ID}
      src={`https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`}
      strategy="lazyOnload"
    />
  )
}
