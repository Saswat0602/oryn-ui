import { readFileSync } from 'node:fs'
import path from 'node:path'
import Link from 'next/link'
import { GlassToolbarExperiment } from '@/lib/examples/glass-toolbar-experiment'
import { WorkflowPreview } from '@/components/WorkflowPreview'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Translucent Analytics Toolbar',
  description: 'A CSS glass toolbar over service telemetry with a solid, high-contrast fallback.',
  path: '/docs/examples/glass-toolbar',
})

export default function GlassToolbarPage() {
  const sourceDir = path.join(process.cwd(), 'src/lib/examples')
  const source = readFileSync(path.join(sourceDir, 'glass-toolbar-experiment.tsx'), 'utf8')
  const css = readFileSync(path.join(sourceDir, 'glass-toolbar-experiment.module.css'), 'utf8')
  return (
    <article className="min-w-0 space-y-5 pb-12">
      <Link href="/docs/examples" className="text-sm text-muted-foreground hover:text-foreground">Application patterns</Link>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Translucent Analytics Toolbar</h1>
        <p className="mt-2 text-sm text-muted-foreground">Switch metrics or choose a solid background to compare both treatments.</p>
      </header>
      <WorkflowPreview filename="glass-toolbar-experiment.tsx"
        code={`${source}\n/* glass-toolbar-experiment.module.css\n${css}*/`}>
        <GlassToolbarExperiment />
      </WorkflowPreview>
      <p className="text-sm text-muted-foreground">
        CSS provides the contrast and fallback this toolbar needs. WebGL refraction would need to earn its mobile GPU cost
        and demonstrate idle rendering and graceful recovery after context loss.
      </p>
    </article>
  )
}
