import Link from 'next/link'
import { ExternalLink, Github, Package } from 'lucide-react'
import { OrynLogo } from './OrynLogo'
import { siteConfig } from '@/lib/site-config'

const DOC_LINKS = [
  { label: 'Getting Started', href: '/docs/getting-started' },
  { label: 'Installation', href: '/docs/installation' },
  { label: 'All Components', href: '/docs/components' },
  { label: 'Headless Hooks', href: '/docs/hooks' },
  { label: 'Examples', href: '/docs/examples' },
  { label: 'Theme Builder', href: '/theme-builder' },
]

const COMPONENT_LINKS = [
  { label: 'Button', href: '/docs/components/button' },
  { label: 'Dialog', href: '/docs/components/dialog' },
  { label: 'Data Table', href: '/docs/components/data-table' },
  { label: 'Chart', href: '/docs/components/chart' },
  { label: 'Form', href: '/docs/components/form' },
  { label: 'Prompt Input', href: '/docs/components/prompt-input' },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border/40 bg-background/80 backdrop-blur-sm">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-3">
            <Link href="/" className="inline-flex items-center space-x-2.5 group">
              <OrynLogo size={26} className="rounded-lg shrink-0 transition-transform group-hover:scale-105" />
              <span className="font-bold text-sm tracking-tight text-foreground">
                {siteConfig.fullName}
              </span>
            </Link>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-sm">
              Open-source React and Tailwind CSS component library with {siteConfig.totalComponents}{' '}
              accessible, tree-shakable TypeScript UI components, hooks, and AI interface primitives.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={siteConfig.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
              <span className="text-border">•</span>
              <a
                href={siteConfig.links.npm}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <Package className="h-3.5 w-3.5" />
                <span>npm ({siteConfig.version})</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            </div>
          </div>

          {/* Navigation Columns */}
          <nav
            aria-label="Footer documentation links"
            className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs"
          >
            <div className="space-y-2.5">
              <h3 className="font-semibold text-foreground">Documentation</h3>
              <ul className="space-y-2">
                {DOC_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-semibold text-foreground">Popular Components</h3>
              <ul className="space-y-2">
                {COMPONENT_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-semibold text-foreground">Resources</h3>
              <ul className="space-y-2">
                <li>
                  <a
                    href={siteConfig.links.releases}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <span>Changelog</span>
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                </li>
                <li>
                  <a
                    href={siteConfig.links.issues}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <span>Report an Issue</span>
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                </li>
                <li>
                  <Link
                    href="/sitemap.xml"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Sitemap
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-border/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <p>
            Built by{' '}
            <a
              href="https://github.com/Saswat0602"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:underline font-medium"
            >
              Saswat Ranjan Mohanty
            </a>
            . Licensed under the MIT License.
          </p>
          <p className="font-mono">
            oryn-ui {siteConfig.version}
          </p>
        </div>
      </div>
    </footer>
  )
}

