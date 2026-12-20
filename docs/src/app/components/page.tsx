import type { Metadata } from 'next'
import ComponentsDemoClient from '@/components/pages/ComponentsDemoClient'
import { createPageMetadata } from '@/lib/seo'
import { siteConfig } from '@/lib/site-config'

export const metadata: Metadata = createPageMetadata({
  title: 'Interactive Drawer & Accordion Playground',
  description: `Try interactive Drawer and Accordion React components live in the ${siteConfig.fullName} playground.`,
  path: '/components',
  keywords: ['React Drawer playground', 'React Accordion demo', 'interactive UI playground'],
})

export default function ComponentsDemoPage() {
  return <ComponentsDemoClient />
}
