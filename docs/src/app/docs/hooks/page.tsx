import type { Metadata } from 'next'
import HooksClient from '@/components/pages/HooksClient'
import { createPageMetadata } from '@/lib/seo'
import { siteConfig } from '@/lib/site-config'

export const metadata: Metadata = createPageMetadata({
  title: 'Headless React Hooks',
  description: `Tree-shakable React hooks included with ${siteConfig.fullName}: useClipboard, useHotkeys, useDebounce, useLocalStorage, useControllableState, and more.`,
  path: '/docs/hooks',
  keywords: ['React hooks library', 'oryn-ui hooks', 'useClipboard', 'useHotkeys', 'useDebounce'],
})

export default function HooksPage() {
  return <HooksClient />
}
