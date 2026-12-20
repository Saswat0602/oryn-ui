'use client'

import { useState, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { Code2, Eye } from 'lucide-react'
import { Button } from 'oryn-ui/button'

const CodeBlock = dynamic(() => import('./CodeBlock').then((module) => module.CodeBlock), {
  loading: () => <p role="status" className="p-4 text-sm text-muted-foreground">Loading code…</p>,
})

export function WorkflowPreview({ children, code, filename, controls, codeOptions }: {
  children: ReactNode
  code: string
  filename: string
  controls?: ReactNode
  codeOptions?: ReactNode
}) {
  const [showCode, setShowCode] = useState(false)
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div aria-label="Example view" role="group" className="flex gap-1">
          <Button size="sm" variant={showCode ? 'ghost' : 'secondary'} aria-pressed={!showCode} onClick={() => setShowCode(false)}>
            <Eye size={14} aria-hidden="true" /> Preview
          </Button>
          <Button size="sm" variant={showCode ? 'secondary' : 'ghost'} aria-pressed={showCode} onClick={() => setShowCode(true)}>
            <Code2 size={14} aria-hidden="true" /> Code
          </Button>
        </div>
        {controls}
      </div>
      <div hidden={showCode}>{children}</div>
      {showCode && (
        <div className="min-w-0 space-y-3 p-4">
          {codeOptions}
          <CodeBlock code={code} filename={filename} showLineNumbers />
        </div>
      )}
    </section>
  )
}
