import type { Metadata } from 'next'
import ExamplesClient from '@/components/pages/ExamplesClient'
import { createPageMetadata } from '@/lib/seo'
import { siteConfig } from '@/lib/site-config'

export const metadata: Metadata = createPageMetadata({
  title: 'Production UI Examples & Patterns',
  description: `Explore real-world enterprise UI examples built with ${siteConfig.fullName}: authentication flows, analytics dashboards, billing portals, settings, and AI agent chat interfaces.`,
  path: '/docs/examples',
  keywords: ['React UI examples', 'dashboard UI examples', 'Tailwind UI templates', 'AI chat UI'],
})

export default function ExamplesPage() {
  return <ExamplesClient />
}
