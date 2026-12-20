import { readFileSync } from 'node:fs'
import path from 'node:path'
import Link from 'next/link'
import { AgentWorkspace } from '@/lib/examples/agent-workspace'
import { WorkflowPreview } from '@/components/WorkflowPreview'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Agent Workspace',
  description: 'An incident analysis workspace with a conversation, tool results, and a resizable run inspector.',
  path: '/docs/examples/agent-workspace',
})

export default function AgentWorkspacePage() {
  const source = readFileSync(path.join(process.cwd(), 'src/lib/examples/agent-workspace.tsx'), 'utf8')
  return (
    <article className="min-w-0 space-y-5 pb-12">
      <Link href="/docs/examples" className="text-sm text-muted-foreground hover:text-foreground">Application patterns</Link>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Agent Workspace</h1>
        <p className="mt-2 text-sm text-muted-foreground">Send a prompt, inspect an incident lookup, or simulate an outage and retry the run. The workspace uses local demo data.</p>
      </header>
      <WorkflowPreview filename="agent-workspace.tsx" code={source}><AgentWorkspace /></WorkflowPreview>
    </article>
  )
}
