'use client'

import { useConsent } from '@/components/ConsentProvider'

export default function ConsentPreferencesButton() {
  const { openSettings } = useConsent()

  return (
    <button
      type="button"
      onClick={openSettings}
      className="hover:text-white transition-colors"
    >
      Cookie settings
    </button>
  )
}
