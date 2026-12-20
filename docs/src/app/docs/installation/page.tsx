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
  return (
    <>
      <InstallationClient />
      <section className="mx-auto max-w-5xl px-6 pb-12">
        <h2 className="text-xl font-semibold">Supported consumer setups</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          React 18 and 19 apps can import the compiled stylesheet directly. Tailwind CSS 3 and 4
          are optional for utility authoring, and Lucide is optional for consumer-supplied icons.
          ORYN includes the icons used by its components.
        </p>
      </section>
    </>
  )
}
