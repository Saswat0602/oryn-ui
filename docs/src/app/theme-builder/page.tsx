import type { Metadata } from 'next'
import ThemeBuilderClient from '@/components/pages/ThemeBuilderClient'
import { createPageMetadata } from '@/lib/seo'
import { siteConfig } from '@/lib/site-config'

export const metadata: Metadata = createPageMetadata({
  title: 'Theme Builder & CSS Token Generator',
  description: `Customize colors, typography, and border radius interactively with the ${siteConfig.fullName} Theme Builder. Export ready-to-paste CSS variables and Tailwind configs.`,
  path: '/theme-builder',
  keywords: ['theme builder', 'Tailwind theme generator', 'CSS variables generator', 'dark mode theme'],
})

export default function ThemeBuilderPage() {
  return <ThemeBuilderClient />
}
