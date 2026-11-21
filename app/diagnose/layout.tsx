import type { Metadata } from 'next'
import { createSeoMetadata } from '@/lib/seoMetadata'

export const metadata: Metadata = createSeoMetadata({
  title: 'Free Phone Diagnostic Test | Fonestack',
  description:
    'Run Fonestack’s free browser-based phone diagnostic to check screen, touch, speaker, microphone, cameras, motion sensors and vibration before repair or purchase.',
  path: '/diagnose',
})

export default function DiagnoseLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
