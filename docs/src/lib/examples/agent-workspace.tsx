'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  Badge, Button, MessageBubble, PromptInput, ReasoningDisclosure,
  Resizable, ResizableHandle, ResizablePanel, Timeline, ToolCallCard,
} from 'oryn-ui'

type RunStatus = 'running' | 'completed' | 'failed' | 'stopped'
type Run = { prompt: string; status: RunStatus; step: number; fail: boolean }
const response = [
  'The event backlog increased after the 14:05 UTC deployment. ',
  'Billing workers are processing retries, with p95 latency at 304 ms. ',
  'Pause the rollout and verify queue depth before resuming.',
]
const milestones = {
  running: 'Run started',
  completed: 'Run completed',
  failed: 'Run failed. Incident lookup unavailable.',
  stopped: 'Run stopped',
}

const narrowQuery = '(max-width: 740px)'
function subscribeViewport(callback: () => void) {
  const query = window.matchMedia(narrowQuery)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}
function isNarrowViewport() { return window.matchMedia(narrowQuery).matches }

export function AgentWorkspace() {
  const [run, setRun] = useState<Run | null>(null)
  const [toolOutage, setToolOutage] = useState(false)
  const composer = useRef<HTMLDivElement>(null)
  const isNarrow = useSyncExternalStore(subscribeViewport, isNarrowViewport, () => false)
  const focusComposer = () => composer.current?.querySelector('textarea')?.focus()

  useEffect(() => {
    if (run?.status !== 'running') return
    const timeout = window.setTimeout(() => {
      setRun((active) => {
        if (!active || active !== run) return active
        if (active.fail && active.step === 1) return { ...active, status: 'failed' }
        if (active.step === response.length) return { ...active, status: 'completed' }
        return { ...active, step: active.step + 1 }
      })
    }, 650)
    return () => window.clearTimeout(timeout)
  }, [run])

  function start(prompt: string, fail = toolOutage) {
    setRun({ prompt, status: 'running', step: 0, fail })
    focusComposer()
  }

  function stop() {
    setRun((active) => active?.status === 'running' ? { ...active, status: 'stopped' } : active)
    focusComposer()
  }

  const status = run?.status
  const startedTool = run ? run.step >= 1 : false
  const toolStatus = status === 'failed' ? 'error' : status === 'completed' ? 'success' : status === 'stopped' || !startedTool ? 'pending' : 'running'

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <span className="text-sm font-semibold">Incident analysis</span>
        <Badge variant={status === 'failed' ? 'destructive' : 'outline'}>{status ?? 'Ready'}</Badge>
      </div>
      <Resizable direction={isNarrow ? 'vertical' : 'horizontal'} unit="%" defaultSize={63} minSize={40} maxSize={76}
        className={isNarrow ? 'h-[760px]' : 'h-[560px]'}>
        <ResizablePanel className="flex min-w-0 flex-col">
          <section aria-label="Conversation" className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
            <MessageBubble role="assistant" author="Operations assistant"
              content="Ask me to summarize the latest billing incident and suggest a safe next step." />
            {run && (
              <>
                <MessageBubble role="user" author="You" content={run.prompt} className="break-words" />
                <ReasoningDisclosure title="Run summary" summary="Reviewing rollout and queue telemetry">
                  <p className="text-xs text-muted-foreground">The assistant queries the demo incident log and compares it with the rollout timeline.</p>
                </ReasoningDisclosure>
                {run.step > 0 && (
                  <MessageBubble role="assistant" author="Operations assistant" content={response.slice(0, run.step).join(' ')}
                    isStreaming={status === 'running'} />
                )}
                {status === 'completed' && (
                  <details className="rounded-lg border border-border px-3 py-2 text-xs">
                    <summary className="cursor-pointer font-medium">Sources</summary>
                    <ul className="mt-2 space-y-1 text-muted-foreground">
                      <li>Incident INC-2041 · Billing worker retries</li>
                      <li>Deployment log · Release 2026.12.20.3</li>
                    </ul>
                  </details>
                )}
              </>
            )}
          </section>
          <div className="space-y-2 border-t border-border p-4">
            <PromptInput ref={composer} aria-label="Incident prompt" placeholder="Ask about the incident…" maxRows={3}
              loading={status === 'running'} onSubmit={start} onStop={stop} />
            <p role="status" aria-live="polite" className="min-h-4 text-xs text-muted-foreground">
              {status ? milestones[status] : 'Ready to run'}
            </p>
          </div>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize conversation and run inspector" withHandle />
        <ResizablePanel className="space-y-4 p-4">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold">Run inspector</h2>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input type="checkbox" checked={toolOutage} onChange={(event) => setToolOutage(event.target.checked)}
                disabled={status === 'running'} />
              Simulate incident lookup outage
            </label>
          </div>
          {run && (
            <>
              <Timeline items={[
                { title: 'Prompt accepted', status: 'completed' },
                { title: 'Look up incident', status: status === 'failed' ? 'error' : startedTool ? 'completed' : 'current' },
                { title: 'Summarize findings', status: status === 'completed' ? 'completed' : status === 'running' && startedTool ? 'current' : 'upcoming' },
              ]} />
              <ToolCallCard name="Lookup incident" status={toolStatus} args={{ service: 'billing-workers', incident: 'INC-2041' }}
                result={status === 'failed' ? { error: 'Demo incident service returned 503' } : status === 'completed' ? { incident: 'INC-2041', latencyMs: 304 } : undefined} />
              {(status === 'failed' || status === 'stopped') && (
                <Button size="sm" variant="outline" onClick={() => { setToolOutage(false); start(run.prompt, false) }}>Retry run</Button>
              )}
            </>
          )}
        </ResizablePanel>
      </Resizable>
    </div>
  )
}
