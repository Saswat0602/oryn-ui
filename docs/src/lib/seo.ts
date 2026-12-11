import type { Metadata } from 'next'
import { siteConfig } from '@/lib/site-config'

export const BASE_KEYWORDS: readonly string[] = [
  'ORYN',
  'ORYN UI',
  'oryn-ui',
  'ORYN UI library',
  'React component library',
  'React UI library',
  'Tailwind CSS components',
  'TypeScript UI library',
  'Next.js UI components',
  'accessible React components',
  'UI design system',
  'React 18 and 19 components',
  'AI UI components',
  'headless React hooks',
]

export interface PageSeoInput {
  title: string
  description: string
  path: string
  keywords?: readonly string[]
  type?: 'website' | 'article'
}

/**
 * Generates standardized Next.js Metadata with canonical URL, OpenGraph, and Twitter tags.
 */
export function createPageMetadata({
  title,
  description,
  path,
  keywords = [],
  type = 'website',
}: PageSeoInput): Metadata {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const canonicalUrl = normalizedPath === '/' ? siteConfig.url : `${siteConfig.url}${normalizedPath}`
  const fullTitle = title.includes(siteConfig.fullName)
    ? title
    : `${title} | ${siteConfig.fullName}`

  const mergedKeywords = Array.from(new Set([...keywords, ...BASE_KEYWORDS]))

  return {
    title,
    description,
    keywords: mergedKeywords,
    alternates: {
      canonical: normalizedPath,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: siteConfig.fullName,
      locale: 'en_US',
      type,
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: ['/twitter-image'],
    },
  }
}

export interface JsonLdNode {
  '@type': string
  [key: string]: unknown
}

export interface JsonLdGraph {
  '@context': 'https://schema.org'
  '@graph': JsonLdNode[]
}

/**
 * Generates Organization, WebSite, and SoftwareApplication Schema.org JSON-LD for root layout.
 */
export function buildSiteStructuredData(): JsonLdGraph {
  const orgId = `${siteConfig.url}/#organization`
  const websiteId = `${siteConfig.url}/#website`
  const softwareId = `${siteConfig.url}/#software`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: siteConfig.fullName,
        alternateName: ['ORYN', 'oryn-ui'],
        url: siteConfig.url,
        logo: {
          '@type': 'ImageObject',
          url: `${siteConfig.url}/icon-512.png`,
          width: 512,
          height: 512,
        },
        sameAs: [siteConfig.links.github, siteConfig.links.npm],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: siteConfig.fullName,
        alternateName: ['ORYN', 'oryn-ui', 'ORYN Component Library'],
        url: siteConfig.url,
        description: `${siteConfig.description} Precision-engineered React & Tailwind CSS components.`,
        publisher: { '@id': orgId },
        inLanguage: 'en-US',
      },
      {
        '@type': 'SoftwareApplication',
        '@id': softwareId,
        name: siteConfig.fullName,
        alternateName: ['ORYN', 'oryn-ui'],
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Web, Cross-platform',
        softwareVersion: siteConfig.rawVersion,
        url: siteConfig.url,
        downloadUrl: siteConfig.links.npm,
        installUrl: siteConfig.links.npm,
        license: 'https://opensource.org/licenses/MIT',
        programmingLanguage: ['TypeScript', 'React', 'CSS'],
        author: { '@id': orgId },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        description:
          'ORYN UI is an open-source React and Tailwind CSS UI component library offering 75+ accessible, tree-shakable components, headless hooks, and AI interface primitives.',
      },
    ],
  }
}

export interface ComponentSeoContext {
  slug: string
  title: string
  description: string
  category: string
}

/**
 * Generates BreadcrumbList and TechArticle Schema.org JSON-LD for individual component pages.
 */
export function buildComponentStructuredData(component: ComponentSeoContext): JsonLdGraph {
  const pageUrl = `${siteConfig.url}/docs/components/${component.slug}`
  const orgId = `${siteConfig.url}/#organization`
  const websiteId = `${siteConfig.url}/#website`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: siteConfig.url,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Components',
            item: `${siteConfig.url}/docs/components`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: component.title,
            item: pageUrl,
          },
        ],
      },
      {
        '@type': 'TechArticle',
        headline: `${component.title} — ${siteConfig.fullName} React Component`,
        description: component.description,
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        articleSection: component.category,
        author: { '@id': orgId },
        publisher: { '@id': orgId },
        isPartOf: { '@id': websiteId },
        inLanguage: 'en-US',
        about: {
          '@type': 'SoftwareSourceCode',
          name: `${component.title} (${siteConfig.packageName}/${component.slug})`,
          codeRepository: siteConfig.links.github,
          programmingLanguage: 'TypeScript',
          runtimePlatform: 'React',
        },
      },
    ],
  }
}

