'use client'

import React, { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ComponentCategory } from '@/types/component'
import { ComponentPreview } from './ComponentPreview'
import { ComponentPlayground } from './playground'
import { PropsTable } from './PropsTable'
import { CodeBlock } from './CodeBlock'
import { siteConfig } from '@/lib/site-config'
import Link from 'next/link'
import { Copy, Check, Eye, Code2, Terminal, BookOpen, ExternalLink, Github, ChevronLeft, ChevronRight, Sparkles, Layers } from 'lucide-react'
import { getComponentExamples } from '@/lib/component-examples'
import { getComponentProps } from '@/lib/component-props'
import { getComponentBySlug, getAllComponents } from '@/lib/component-registry'
import { getPlaygroundConfig } from '@/lib/playground'
import { UsageGuide } from './UsageGuide'
import { getComponentKeyboardInteractions } from '@/lib/component-keyboard'

interface ComponentDocumentationProps {
  slug: string
  component: {
    title: string
    description: string
    category: ComponentCategory
    version: string
    status: 'stable' | 'beta' | 'alpha' | 'deprecated'
    tags: readonly string[]
  }
}

export function ComponentDocumentation({ slug, component }: ComponentDocumentationProps) {
  const [activeTab, setActiveTab] = useState<'examples' | 'props' | 'usage' | 'guide'>('examples')
  const [copiedInstall, setCopiedInstall] = useState(false)
  const [copiedImport, setCopiedImport] = useState(false)

  // Get component examples and props based on slug
  const examples = getComponentExamples(slug)
  const props = getComponentProps(slug)
  const playgroundConfig = getPlaygroundConfig(slug)

  // Previous & Next navigation
  const allComponents = getAllComponents()
  const currentIndex = allComponents.findIndex((c) => c.slug === slug)
  const prevComponent = currentIndex > 0 ? allComponents[currentIndex - 1] : null
  const nextComponent = currentIndex < allComponents.length - 1 ? allComponents[currentIndex + 1] : null

  // Related Components
  const relatedSlugs = RELATED_MAP[slug] || allComponents
    .filter((c) => c.category === component.category && c.slug !== slug)
    .slice(0, 3)
    .map((c) => c.slug)
  const relatedComponents = relatedSlugs
    .map((s) => getComponentBySlug(s))
    .filter(Boolean) as (typeof allComponents[0])[]

  const exportName = (component as any).exportName || component.title.replace(/\s+/g, '')
  const defaultImport = siteConfig.imports.root(exportName)

  const handleCopyInstall = () => {
    navigator.clipboard.writeText(siteConfig.installCommands.npm)
    setCopiedInstall(true)
    setTimeout(() => setCopiedInstall(false), 2000)
  }

  const handleCopyImport = () => {
    navigator.clipboard.writeText(defaultImport)
    setCopiedImport(true)
    setTimeout(() => setCopiedImport(false), 2000)
  }

  return (
    <div className="space-y-8 sm:space-y-10 w-full">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/docs/components" className="hover:text-foreground transition-colors">
          Components
        </Link>
        <span>/</span>
        <span>{component.category}</span>
        <span>/</span>
        <span className="text-foreground font-medium">{component.title}</span>
      </nav>

      {/* Component Title & Header */}
      <div className="space-y-3 sm:space-y-4 border-b border-border/40 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            {component.title}
          </h1>

          {/* Quick links to npm & GitHub */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <a
              href={siteConfig.links.npm}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-border/50 bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="npm package"
            >
              <span className="font-bold text-red-500">npm</span>
              <span className="hidden sm:inline">{siteConfig.packageName}</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
            <a
              href={siteConfig.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-border/50 bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="GitHub source"
            >
              <Github className="h-3.5 w-3.5" />
              <span>Source</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          </div>
        </div>

        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-3xl">
          {component.description}
        </p>

        {/* Quick copy snippet strip */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1 max-w-full">
          <button
            onClick={handleCopyInstall}
            className="group inline-flex items-center justify-between sm:justify-start gap-2 px-3 py-1.5 text-xs font-mono rounded-md bg-muted/40 hover:bg-muted border border-border/40 text-foreground transition-colors cursor-pointer w-full sm:w-auto"
            title="Copy npm install command"
          >
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-muted-foreground">$</span>
              <span className="truncate">npm i {siteConfig.packageName}</span>
            </div>
            {copiedInstall ? (
              <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 ml-1" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground shrink-0 ml-1" />
            )}
          </button>

          <button
            onClick={handleCopyImport}
            className="group inline-flex items-center justify-between sm:justify-start gap-2 px-3 py-1.5 text-xs font-mono rounded-md bg-muted/40 hover:bg-muted border border-border/40 text-foreground transition-colors cursor-pointer w-full sm:w-auto overflow-hidden"
            title="Copy import statement"
          >
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-muted-foreground shrink-0">import</span>
              <span className="truncate">&#123; {exportName} &#125;</span>
              <span className="text-muted-foreground shrink-0 hidden sm:inline">from &apos;{siteConfig.packageName}&apos;</span>
              <span className="text-muted-foreground shrink-0 sm:hidden">from &apos;{siteConfig.packageName}&apos;</span>
            </div>
            {copiedImport ? (
              <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 ml-1" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground shrink-0 ml-1" />
            )}
          </button>
        </div>
      </div>

      {/* Hero Interactive Component Playground */}
      <section className="space-y-3">
        <ComponentPlayground config={playgroundConfig} />
      </section>

      {/* Sleek Segmented Navigation Tabs */}
      <div className="w-full overflow-x-auto pb-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 pt-6">
        <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-muted/40 border border-border/50 text-xs sm:text-sm min-w-max">
          {[
            { id: 'examples', label: 'All Variants & Examples', icon: Layers },
            { id: 'props', label: 'API Reference', icon: Code2 },
            { id: 'usage', label: 'Installation & Import', icon: Terminal },
            { id: 'guide', label: 'Accessibility & Guidelines', icon: BookOpen }
          ].map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'examples' | 'props' | 'usage' | 'guide')}
                className={`flex items-center gap-2 py-1.5 px-3.5 rounded-lg font-medium text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-background text-foreground shadow-2xs font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="pt-4">
        <AnimatePresence mode="wait">
          {activeTab === 'examples' && (
            <div key="examples" id="examples" className="scroll-mt-20 space-y-8 sm:space-y-10">
              {examples.length > 0 ? (
                examples.map((example, index) => (
                  <ComponentPreview 
                    key={index}
                    title={example.title}
                    description={example.description}
                    code={example.code}
                  >
                    {example.preview}
                  </ComponentPreview>
                ))
              ) : (
                <div className="text-center py-12 border border-dashed border-border/50 rounded-lg">
                  <h3 className="text-sm font-semibold mb-1 text-foreground">Preview in development</h3>
                  <p className="text-xs text-muted-foreground">
                    Interactive examples for {component.title} are being compiled.
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'props' && (
            <div key="props" className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  Component Props
                </h3>
                <p className="text-xs text-muted-foreground">
                  TypeScript interfaces and prop specifications for {component.title}.
                </p>
              </div>
              <PropsTable props={props} />
            </div>
          )}

          {activeTab === 'usage' && (
            <div key="usage" className="space-y-8">
              {/* Installation */}
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-foreground">Package Installation</h3>
                <p className="text-xs text-muted-foreground">Add {siteConfig.fullName} components to your project via your preferred package manager.</p>
                
                <div className="relative">
                  <CodeBlock language="bash" code={siteConfig.installCommands.npm} />
                </div>
              </div>
              
              {/* Import Options */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Import Methods</h3>
                  <p className="text-xs text-muted-foreground">{siteConfig.fullName} supports full library imports, categorized module bundles, or direct individual component imports.</p>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-semibold text-foreground">1. Full Library Import (Recommended)</h4>
                    <CodeBlock 
                      language="tsx" 
                      code={siteConfig.imports.root(exportName)} 
                    />
                  </div>
                  
                  {getIndividualImportCommand(slug) && (
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-semibold text-foreground">2. Individual Tree-shaking Import</h4>
                      <CodeBlock 
                        language="tsx" 
                        code={getIndividualImportCommand(slug)!} 
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <h4 className="text-xs font-semibold text-foreground">3. CLI Direct Source Copy (shadcn-style)</h4>
                    <CodeBlock 
                      language="bash" 
                      code={siteConfig.cli.add(slug)} 
                    />
                  </div>
                </div>
              </div>
              
              {/* Basic Usage */}
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-foreground">Basic Code Example</h3>
                <CodeBlock 
                  language="tsx" 
                  code={examples[0]?.code || `${siteConfig.imports.root(exportName)}\n\nexport default function Example() {\n  return <${exportName} />\n}`} 
                />
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <div key="guide" className="space-y-8">
              <div>
                <h3 className="text-base font-semibold text-foreground">Design &amp; Accessibility Guidelines</h3>
                <p className="text-xs text-muted-foreground">
                  Best practices and accessibility guidelines for {component.title} in enterprise applications.
                </p>
              </div>
              
              {getBestPractices(slug).length > 0 || getCommonMistakes(slug).length > 0 || getTips(slug).length > 0 ? (
                <UsageGuide 
                  componentName={component.title}
                  bestPractices={getBestPractices(slug)}
                  commonMistakes={getCommonMistakes(slug)}
                  tips={getTips(slug)}
                  examples={getUsageExamples(slug)}
                />
              ) : null}

              {/* WAI-ARIA Keyboard Navigation Table */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-foreground">Keyboard Interactions</h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">WAI-ARIA</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Standard keyboard shortcuts and roving tabindex behaviors supported by {component.title}.
                </p>
                <div className="overflow-x-auto rounded-lg border border-border/50 bg-card/40">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border/50 bg-muted/40 font-mono text-[11px] text-muted-foreground">
                        <th className="py-2.5 px-4 font-semibold w-44">Key</th>
                        <th className="py-2.5 px-4 font-semibold">Action &amp; Focus Behavior</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {getComponentKeyboardInteractions(slug).map((k, idx) => (
                        <tr key={idx} className="hover:bg-muted/30 transition-colors">
                          <td className="py-2.5 px-4 font-mono font-medium text-foreground whitespace-nowrap">
                            <kbd className="px-2 py-1 rounded bg-muted border border-border/60 text-[11px] shadow-2xs">{k.key}</kbd>
                          </td>
                          <td className="py-2.5 px-4 text-muted-foreground leading-relaxed">
                            {k.description}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Accessibility Foundation Checklist */}
              <div className="space-y-4 p-5 rounded-lg border border-border/40 bg-card/40 text-xs">
                <h4 className="font-semibold text-foreground">Accessibility Specifications for {component.title}</h4>
                <ul className="list-disc list-inside space-y-1.5 text-muted-foreground">
                  <li>Full keyboard navigation and logical tab sequencing per WAI-ARIA authoring practices.</li>
                  <li>Tested to exceed WCAG 2.1 AA 4.5:1 contrast requirements in both light and dark modes.</li>
                  <li>Proper ARIA roles, states, and properties announced clearly to screen readers.</li>
                  <li>Focus management: visible focus rings with :focus-visible and focus restoration.</li>
                </ul>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Related Components Section */}
      {relatedComponents.length > 0 && (
        <section className="space-y-4 pt-6 border-t border-border/40">
          <div>
            <h3 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
              Related Components
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Complementary components commonly used alongside {component.title}.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {relatedComponents.map((rel) => (
              <Link
                key={rel.slug}
                href={`/docs/components/${rel.slug}`}
                className="group flex flex-col justify-between p-4 rounded-xl border border-border/50 bg-card/60 hover:bg-muted/40 hover:border-primary/50 transition-all shadow-2xs hover:shadow-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                      {rel.title}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border/40">
                      {rel.category}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {rel.description}
                  </p>
                </div>
                <div className="pt-3 flex items-center gap-1 text-[11px] font-medium text-primary opacity-80 group-hover:opacity-100 transition-opacity">
                  <span>Explore component</span>
                  <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Bottom Component Pagination (< Previous | Next >) */}
      <div className="pt-8 sm:pt-10 border-t border-border/40 flex items-center justify-between gap-3 sm:gap-4">
        {prevComponent ? (
          <Link
            href={`/docs/components/${prevComponent.slug}`}
            className="group flex flex-col items-start gap-1 p-2.5 sm:p-3 rounded-lg border border-border/40 hover:border-primary/50 hover:bg-muted/30 transition-all max-w-[48%]"
          >
            <span className="text-[11px] text-muted-foreground flex items-center gap-1 font-mono">
              <ChevronLeft className="h-3 w-3" />
              <span>Previous</span>
            </span>
            <span className="text-xs sm:text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate w-full">
              {prevComponent.title}
            </span>
          </Link>
        ) : (
          <div />
        )}

        {nextComponent ? (
          <Link
            href={`/docs/components/${nextComponent.slug}`}
            className="group flex flex-col items-end gap-1 p-2.5 sm:p-3 rounded-lg border border-border/40 hover:border-primary/50 hover:bg-muted/30 transition-all max-w-[48%] ml-auto text-right"
          >
            <span className="text-[11px] text-muted-foreground flex items-center gap-1 font-mono">
              <span>Next</span>
              <ChevronRight className="h-3 w-3" />
            </span>
            <span className="text-xs sm:text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate w-full">
              {nextComponent.title}
            </span>
          </Link>
        ) : null}
      </div>
    </div>
  )
}

function getIndividualImportCommand(slug: string): string {
  const component = getComponentBySlug(slug)
  const componentName = (component as any)?.exportName || component?.title.replace(/\s+/g, '') || slug
  return siteConfig.imports.subpath(componentName, slug)
}

function getBestPractices(slug: string): string[] {
  const practices: Record<string, string[]> = {
    button: [
      'Use clear, action-oriented labels that describe what the button does',
      'Provide loading states for async operations',
      'Use appropriate button variants (default for primary actions, secondary/outline for supporting actions)',
      'Ensure sufficient color contrast for accessibility',
      'Include proper ARIA labels for icon-only buttons'
    ],
    input: [
      'Always provide labels for form inputs',
      'Use appropriate input types (email, password, number, etc.)',
      'Provide clear error messages and validation feedback',
      'Use placeholder text sparingly as hints, not as labels',
      'Implement proper keyboard navigation and focus management'
    ],
    checkbox: [
      'Use checkboxes for multiple selections or binary choices',
      'Provide clear, descriptive labels',
      'Group related checkboxes logically',
      'Use indeterminate state for "select all" functionality',
      'Ensure proper spacing between checkboxes and labels'
    ],
    select: [
      'Provide a default placeholder option',
      'Group related options when there are many choices',
      'Use clear, descriptive option labels',
      'Consider using search/filter for long option lists',
      'Provide keyboard navigation support'
    ],
    slider: [
      'Use sliders for continuous value selection',
      'Provide clear min/max labels and current value display',
      'Use appropriate step sizes for the data type',
      'Consider using marks for important values',
      'Ensure the slider is accessible via keyboard'
    ]
  }
  return practices[slug] || []
}

function getCommonMistakes(slug: string): string[] {
  const mistakes: Record<string, string[]> = {
    button: [
      'Using vague labels like "Click here" or "Submit"',
      'Not providing loading states for async operations',
      'Using too many destructive buttons on the same page',
      'Making buttons too small to tap on mobile devices',
      'Not providing proper focus indicators'
    ],
    input: [
      'Using placeholder text as the only label',
      'Not providing validation feedback',
      'Using the wrong input type for the data',
      'Not handling empty states properly',
      'Making inputs too narrow for expected content'
    ],
    checkbox: [
      'Using checkboxes for single selections (use radio buttons instead)',
      'Not providing clear labels',
      'Using indeterminate state incorrectly',
      'Making checkboxes too small to interact with easily'
    ],
    select: [
      'Having too many options without grouping or search',
      'Not providing a default/placeholder option',
      'Making the dropdown too narrow for the content'
    ],
    slider: [
      'Not showing the current value clearly',
      'Using inappropriate step sizes',
      'Making the slider too small to interact with'
    ]
  }
  return mistakes[slug] || []
}

function getTips(slug: string): string[] {
  const tips: Record<string, string[]> = {
    button: [
      'Use icons to enhance button meaning and visual hierarchy',
      'Consider using different sizes for different contexts',
      'Implement proper hover and focus states',
      'Use disabled state appropriately to prevent invalid actions'
    ],
    input: [
      'Use input masks for formatted data like phone numbers',
      'Implement real-time validation for better UX',
      'Use input groups for related fields'
    ],
    checkbox: [
      'Use the indeterminate state for hierarchical selections',
      'Consider using checkbox groups for related options',
      'Ensure consistent spacing and alignment'
    ],
    select: [
      'Use search functionality for long option lists',
      'Consider using multi-select for multiple choices'
    ],
    slider: [
      'Use range sliders for selecting value ranges',
      'Implement proper touch support for mobile devices'
    ]
  }
  return tips[slug] || []
}

function getUsageExamples(slug: string) {
  const examples: Record<string, Array<{ title: string; description: string; code: string; good?: boolean }>> = {
    button: [
      {
        title: 'Good: Clear Action Label',
        description: 'Use descriptive labels that clearly indicate the action.',
        code: `<Button>Save Changes</Button>`,
        good: true
      },
      {
        title: 'Bad: Vague Label',
        description: 'Avoid vague labels that don\'t indicate the action.',
        code: `<Button>Click Here</Button>`,
        good: false
      }
    ],
    input: [
      {
        title: 'Good: Proper Labeling',
        description: 'Always provide clear labels for inputs.',
        code: `<Input \n  label="Email Address" \n  type="email" \n  placeholder="name@example.com" \n/>`,
        good: true
      }
    ]
  }
  return examples[slug] || []
}

const RELATED_MAP: Record<string, string[]> = {
  // Core
  button: ['button-group', 'toggle', 'badge'],
  'button-group': ['button', 'toggle', 'radio-group'],
  card: ['stat-card', 'hover-card', 'layout-shell'],
  input: ['input-group', 'password-input', 'prompt-input', 'textarea'],
  'input-group': ['input', 'button', 'select'],
  label: ['input', 'checkbox', 'switch'],
  progress: ['slider', 'spinner', 'stat-card'],
  radio: ['radio-group', 'checkbox', 'switch'],
  rating: ['slider', 'badge', 'button'],
  select: ['multi-select', 'combobox', 'dropdown-menu'],
  skeleton: ['card', 'spinner', 'progress'],
  slider: ['number-input', 'progress', 'rating'],
  switch: ['checkbox', 'toggle', 'radio'],
  textarea: ['input', 'prompt-input', 'form'],

  // Forms
  accordion: ['collapsible', 'tabs', 'tree-view'],
  breadcrumbs: ['pagination', 'navbar', 'stepper'],
  calendar: ['date-range-picker', 'datetime-picker', 'time-picker'],
  'date-range-picker': ['calendar', 'datetime-picker', 'time-picker'],
  'datetime-picker': ['time-picker', 'calendar', 'date-range-picker'],
  'time-picker': ['datetime-picker', 'calendar', 'date-range-picker'],
  'file-upload': ['form', 'input', 'button'],
  form: ['input', 'select', 'checkbox', 'button'],
  'input-otp': ['input', 'password-input', 'button'],
  'multi-select': ['select', 'combobox', 'badge'],
  'number-input': ['input', 'slider', 'input-group'],
  'password-input': ['input', 'input-otp', 'input-group'],
  'prompt-input': ['textarea', 'input', 'button'],
  'radio-group': ['radio', 'button-group', 'switch'],
  tabs: ['accordion', 'button-group', 'collapsible'],

  // Overlay
  dialog: ['alert-dialog', 'modal', 'sheet'],
  'alert-dialog': ['dialog', 'modal', 'alert'],
  drawer: ['sheet', 'modal', 'dialog'],
  modal: ['dialog', 'alert-dialog', 'sheet'],
  sheet: ['drawer', 'dialog', 'modal'],
  popover: ['tooltip', 'dropdown-menu', 'hover-card'],
  tooltip: ['popover', 'hover-card', 'badge'],
  'dropdown-menu': ['context-menu', 'menubar', 'navigation-menu'],
  'context-menu': ['dropdown-menu', 'menubar', 'popover'],
  'hover-card': ['tooltip', 'popover', 'card'],

  // Layout
  collapsible: ['accordion', 'sidebar', 'toggle'],
  'layout-shell': ['sidebar', 'navbar', 'scroll-area'],
  navbar: ['sidebar', 'navigation-menu', 'breadcrumbs'],
  resizable: ['scroll-area', 'sidebar', 'layout-shell'],
  'scroll-area': ['resizable', 'layout-shell', 'table'],
  separator: ['card', 'sidebar', 'navbar'],
  sidebar: ['navbar', 'layout-shell', 'sheet'],
  toggle: ['button', 'switch', 'button-group'],

  // Navigation
  combobox: ['select', 'command', 'multi-select'],
  command: ['combobox', 'dropdown-menu', 'kbd'],
  menubar: ['navigation-menu', 'dropdown-menu', 'context-menu'],
  'navigation-menu': ['menubar', 'navbar', 'dropdown-menu'],
  pagination: ['breadcrumbs', 'data-table', 'table'],
  stepper: ['timeline', 'breadcrumbs', 'progress'],
  timeline: ['stepper', 'tree-view', 'badge'],
  'tree-view': ['timeline', 'accordion', 'sidebar'],

  // Data
  chart: ['stat-card', 'data-table', 'table'],
  'data-table': ['table', 'pagination', 'stat-card'],
  'stat-card': ['chart', 'card', 'badge'],
  table: ['data-table', 'scroll-area', 'pagination'],

  // Media
  'aspect-ratio': ['avatar', 'carousel', 'card'],
  avatar: ['badge', 'aspect-ratio', 'empty-state'],
  badge: ['avatar', 'kbd'],
  carousel: ['aspect-ratio', 'card', 'pagination'],
  kbd: ['command', 'badge', 'tooltip'],
  typography: ['label', 'card', 'empty-state'],

  // Feedback
  alert: ['banner', 'toast', 'sonner'],
  banner: ['alert', 'toast', 'message-bubble'],
  'empty-state': ['button', 'card', 'typography'],
  'message-bubble': ['prompt-input', 'tool-call-card', 'avatar'],
  'reasoning-disclosure': ['collapsible', 'tool-call-card', 'accordion'],
  sonner: ['toast', 'alert', 'banner'],
  spinner: ['skeleton', 'progress', 'button'],
  toast: ['sonner', 'alert', 'banner'],
  'tool-call-card': ['reasoning-disclosure', 'card', 'message-bubble']
}
