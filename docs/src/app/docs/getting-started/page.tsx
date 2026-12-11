import type { Metadata } from 'next'
import GettingStartedClient from '@/components/pages/GettingStartedClient'
import { createPageMetadata } from '@/lib/seo'
import { siteConfig } from '@/lib/site-config'

export const metadata: Metadata = createPageMetadata({
  title: 'Getting Started with ORYN UI',
  description: `Quickstart guide for ${siteConfig.fullName} (${siteConfig.packageName}). Install the React component library, import scoped styles in 1 line, and ship accessible UI in minutes.`,
  path: '/docs/getting-started',
  keywords: ['getting started', 'quickstart', 'React UI setup'],
})

export default function GettingStartedPage() {
  return <GettingStartedClient />
}
