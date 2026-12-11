import type { Metadata } from 'next'
import InstallationClient from '@/components/pages/InstallationClient'
import { createPageMetadata } from '@/lib/seo'
import { siteConfig } from '@/lib/site-config'

export const metadata: Metadata = createPageMetadata({
  title: 'Installation Guide (Next.js, Vite, Astro)',
  description: `Step-by-step installation instructions for ${siteConfig.fullName} across Next.js App Router, Vite, Astro, Tailwind CSS v4, and Tailwind v3.`,
  path: '/docs/installation',
  keywords: ['install oryn-ui', 'Next.js UI setup', 'Vite React Tailwind UI', 'Tailwind v4 UI library'],
})

export default function InstallationPage() {
  return <InstallationClient />
}
