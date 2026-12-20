import type { Metadata } from 'next'
import HomePageClient from '@/components/pages/HomePageClient'
import { createPageMetadata } from '@/lib/seo'
import { siteConfig } from '@/lib/site-config'

const baseMeta = createPageMetadata({
  title: `${siteConfig.fullName} — React & Tailwind CSS Component Library`,
  description:
    'ORYN UI (oryn-ui) is an open-source React component library featuring 75+ accessible, tree-shakable TypeScript & Tailwind CSS UI components, hooks, and AI primitives.',
  path: '/',
  keywords: ['ORYN component library', 'React UI kit', 'Tailwind CSS UI library'],
})

export const metadata: Metadata = {
  ...baseMeta,
  title: {
    absolute: `${siteConfig.fullName} — React & Tailwind CSS Component Library`,
  },
}

export default function HomePage() {
  return <HomePageClient />
}
