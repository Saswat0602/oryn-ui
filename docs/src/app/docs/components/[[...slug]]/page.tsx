import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ComponentDocumentation } from '@/components/ComponentDocumentation'
import { ComponentsCatalogClient } from '@/components/ComponentsCatalogClient'
import { JsonLd } from '@/components/JsonLd'
import { getComponentBySlug, getAllComponents } from '@/lib/component-registry'
import { buildComponentStructuredData, createPageMetadata } from '@/lib/seo'
import { siteConfig } from '@/lib/site-config'

interface ComponentPageProps {
  params: Promise<{
    slug?: string[]
  }>
}

export default async function ComponentPage({ params }: ComponentPageProps) {
  const resolvedParams = await params
  const slug = resolvedParams.slug?.[0]

  if (!slug) {
    const allComponents = getAllComponents()
    return <ComponentsCatalogClient components={allComponents} />
  }

  const component = getComponentBySlug(slug)

  if (!component) {
    notFound()
  }

  return (
    <>
      <JsonLd
        data={buildComponentStructuredData({
          slug: component.slug,
          title: component.title,
          description: component.description,
          category: component.category,
        })}
      />
      <ComponentDocumentation slug={component.slug} component={component} />
    </>
  )
}

export async function generateStaticParams() {
  const components = getAllComponents()

  return [
    { slug: [] },
    ...components.map((component) => ({
      slug: [component.slug],
    })),
  ]
}

export async function generateMetadata({
  params,
}: ComponentPageProps): Promise<Metadata> {
  const resolvedParams = await params
  const slug = resolvedParams.slug?.[0]

  if (!slug) {
    return createPageMetadata({
      title: `Components Catalog (${siteConfig.totalComponents} React UI Components)`,
      description: `Browse all ${siteConfig.totalComponents} production-ready React components in ${siteConfig.fullName}. Accessible, typed with TypeScript, and styled with Tailwind CSS.`,
      path: '/docs/components',
      keywords: ['React components catalog', 'Tailwind CSS components', 'UI primitives'],
    })
  }

  const component = getComponentBySlug(slug)

  if (!component) {
    return {
      title: 'Component Not Found',
      robots: {
        index: false,
        follow: false,
      },
    }
  }

  const baseDescription = component.description.trim().replace(/\.+$/, '')

  return createPageMetadata({
    title: `${component.title} — React ${component.category} Component`,
    description: `${baseDescription}. Accessible React ${component.title} component with live previews, TypeScript props API, keyboard accessibility, and copy-paste examples in ${siteConfig.fullName}.`,
    path: `/docs/components/${component.slug}`,
    keywords: [
      ...component.tags,
      component.title,
      `${component.title} React component`,
      `Tailwind ${component.title}`,
      `${component.slug} component`,
      component.category,
    ],
    type: 'article',
  })
}
