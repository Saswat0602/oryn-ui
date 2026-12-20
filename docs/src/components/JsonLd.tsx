import type { JsonLdGraph } from '@/lib/seo'

interface JsonLdProps {
  data: JsonLdGraph
}

/**
 * Renders safe, XSS-escaped JSON-LD structured data for search engines.
 */
export function JsonLd({ data }: JsonLdProps) {
  const serialized = JSON.stringify(data).replace(/</g, '\\u003c')

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  )
}

