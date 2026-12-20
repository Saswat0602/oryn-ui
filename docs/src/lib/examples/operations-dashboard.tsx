'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Activity, ArrowUpRight, X } from 'lucide-react'
import { Badge, Button, Chart, DataTable, DateRangePicker, Drawer, EmptyState, MultiSelect, Sidebar, StatCard } from 'oryn-ui'
import type { DateRange } from 'oryn-ui/date-range-picker'
import { WorkflowPreview } from '@/components/WorkflowPreview'
import { defaultTablePreview, operationServices, operationsColumns, operationsTableCode } from './operations-data'

type Scenario = 'ready' | 'loading' | 'empty' | 'error'
type Service = typeof operationServices[number]
const defaultRange = { from: new Date(2026, 11, 14), to: new Date(2026, 11, 20) }
const regions = ['US East', 'EU West'].map((value) => ({ value, label: value }))

function subscribePreview(callback: () => void) {
  window.addEventListener('popstate', callback)
  window.addEventListener('oryn-preview-options', callback)
  return () => {
    window.removeEventListener('popstate', callback)
    window.removeEventListener('oryn-preview-options', callback)
  }
}

export function OperationsDashboard() {
  const search = useSyncExternalStore(subscribePreview, () => window.location.search, () => '')
  const params = new URLSearchParams(search)
  const options = { searchable: params.get('search') !== 'off', selectable: params.get('selection') !== 'off' }
  const [sourceCopy, setSourceCopy] = useState(false)
  const [scenario, setScenario] = useState<Scenario>('ready')
  const [range, setRange] = useState<DateRange>(defaultRange)
  const [activeRegions, setRegions] = useState<string[]>([])
  const [selection, setSelection] = useState<(string | number)[]>([])
  const [service, setService] = useState<Service | null>(null)
  const [section, setSection] = useState('overview')
  const regionPicker = useRef<HTMLDivElement>(null)
  const focusRegionFilter = () => regionPicker.current?.focus()

  useEffect(() => {
    if (scenario !== 'loading') return
    const id = window.setTimeout(() => setScenario('ready'), 850)
    return () => clearTimeout(id)
  }, [scenario])

  function updatePreview(next: typeof defaultTablePreview) {
    const url = new URL(window.location.href)
    for (const [key, enabled] of [['search', next.searchable], ['selection', next.selectable]] as const) {
      if (enabled) url.searchParams.delete(key)
      else url.searchParams.set(key, 'off')
    }
    window.history.replaceState(null, '', url)
    window.dispatchEvent(new Event('oryn-preview-options'))
  }

  const rows = scenario === 'ready' ? operationServices.filter((entry) => {
    const day = new Date(2026, 11, entry.day)
    return (!range.from || day >= range.from) && (!range.to || day <= range.to)
      && (!activeRegions.length || activeRegions.includes(entry.region))
  }) : []
  const peak = rows.reduce<Service | undefined>(
    (current, row) => !current || row.latency > current.latency ? row : current,
    undefined,
  )
  const dailyPeaks = [...new Set(rows.map((row) => row.day))].map((day) =>
    Math.max(...rows.filter((row) => row.day === day).map((row) => row.latency)),
  )
  const change = dailyPeaks.length > 1 ? dailyPeaks.at(-1)! - dailyPeaks[0] : 0
  const openSection = (id: string) => {
    setSection(id)
    document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }
  const controls = (
    <fieldset className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      <legend className="sr-only">Table preview options</legend>
      <label className="flex items-center gap-1.5"><input type="checkbox" checked={options.searchable} onChange={(event) => updatePreview({ ...options, searchable: event.target.checked })} /> Search</label>
      <label className="flex items-center gap-1.5"><input type="checkbox" checked={options.selectable} onChange={(event) => updatePreview({ ...options, selectable: event.target.checked })} /> Row selection</label>
      <Button size="sm" variant="ghost" onClick={() => updatePreview(defaultTablePreview)}>Reset</Button>
    </fieldset>
  )

  return (
    <WorkflowPreview
      filename="service-health-table.tsx"
      controls={controls}
      code={operationsTableCode(options, sourceCopy)}
      codeOptions={(
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-2">
            Import style
            <select className="rounded border border-border bg-background p-1.5" value={sourceCopy ? 'copy' : 'npm'} onChange={(event) => setSourceCopy(event.target.value === 'copy')}>
              <option value="npm">npm package</option>
              <option value="copy">Local source copy</option>
            </select>
          </label>
          {sourceCopy && <code>npx oryn-ui add data-table</code>}
        </div>
      )}
    >
      <div className="grid min-w-0 lg:grid-cols-[10rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <Sidebar title="Operations" width="100%" showToggleButton={false} showSearch={false} showFooter={false}
            items={[
              { id: 'overview', label: 'Overview', active: section === 'overview', onClick: () => openSection('overview') },
              { id: 'service-health', label: 'Service health', active: section === 'service-health', onClick: () => openSection('service-health') },
            ]}
          />
        </aside>
        <div className="min-w-0 space-y-6 px-4 py-5 sm:px-6">
          <header id="overview" className="scroll-mt-20 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">Service reliability</h2>
                <p className="text-xs text-muted-foreground">Production telemetry · December 14–20, 2026</p>
              </div>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                Scenario
                <select className="rounded-md border border-border bg-background p-1.5 text-foreground" value={scenario} onChange={(event) => setScenario(event.target.value as Scenario)}>
                  <option value="ready">Live data</option>
                  <option value="loading">Loading</option>
                  <option value="empty">No records</option>
                  <option value="error">API error</option>
                </select>
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <DateRangePicker ariaLabel="Reporting window" value={range} onChange={setRange}
                presets={[{ label: 'Week of Dec 14', getRange: () => defaultRange }]} />
              <MultiSelect ref={regionPicker} options={regions} value={activeRegions} onChange={setRegions}
                placeholder="Filter regions" aria-label="Filter regions" className="w-full sm:w-48" />
            </div>
            {activeRegions.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label="Applied region filters">
                {activeRegions.map((region) => (
                  <li key={region}>
                    <Badge variant="secondary" className="gap-1.5">
                      {region}
                      <Button size="icon" variant="ghost" className="h-6 w-6" aria-label={`Remove region filter ${region}`}
                        onClick={() => { setRegions(activeRegions.filter((item) => item !== region)); focusRegionFilter() }}>
                        <X size={12} aria-hidden="true" />
                      </Button>
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </header>

          {scenario === 'error' ? (
            <div role="alert" className="space-y-2 rounded-lg border border-destructive/30 p-4">
              <p className="text-sm font-medium">Telemetry request timed out</p>
              <p className="text-xs text-muted-foreground">Retry to reload service metrics.</p>
              <Button size="sm" onClick={() => setScenario('loading')}>Retry</Button>
            </div>
          ) : (
            <>
              {scenario === 'loading' && <p role="status" className="text-xs text-muted-foreground">Refreshing service telemetry…</p>}
              <div className="grid gap-2 sm:grid-cols-2">
                <StatCard title="Services monitored" value={rows.length} size="sm" variant="subtle" icon={<Activity size={15} />}
                  description="In the selected reporting window" />
                <StatCard title="Peak latency" value={peak ? `${peak.latency} ms` : '—'}
                  description="First to last recorded day" size="sm" variant="subtle"
                  trend={dailyPeaks.length > 1 ? { value: `${Math.abs(change)} ms`, direction: change < 0 ? 'down' : change > 0 ? 'up' : 'neutral' } : undefined} />
              </div>
              {rows.length > 0 && (
                <section aria-labelledby="latency-heading" className="space-y-2 border-b border-border pb-4">
                  <h3 id="latency-heading" className="text-sm font-semibold">Latency by service</h3>
                  <Chart type="bar" title="Recorded latency by service" summary={peak && `${peak.name} has the highest recorded latency at ${peak.latency} ms.`}
                    unit="ms" data={rows.map((row) => ({ label: row.name, value: row.latency }))} />
                </section>
              )}
              <section id="service-health" className="min-w-0 space-y-2 scroll-mt-20">
                <h3 className="text-sm font-semibold">Service health</h3>
                <DataTable key={`${options.searchable}-${options.selectable}`} data={rows} rowKey="id"
                  columns={[
                    ...operationsColumns,
                    {
                      key: 'details', header: 'Details', sortable: false,
                      cell: (row) => <Button variant="ghost" size="sm" onClick={() => setService(row)}
                        aria-label={`Inspect ${row.name}`}>Inspect <ArrowUpRight size={13} aria-hidden="true" /></Button>,
                    },
                  ]}
                  searchable={options.searchable} selectable={options.selectable}
                  selectedRows={selection} onSelectionChange={setSelection}
                  loading={scenario === 'loading'}
                  emptyState={<EmptyState title="No services found" description="Try a different reporting window or region." />}
                />
              </section>
            </>
          )}
        </div>
      </div>
      <Drawer isOpen={service !== null} onClose={() => setService(null)} position="right" title={service?.name ?? 'Service details'}
        className="max-w-full" width={380}>
        {service && (
          <dl className="space-y-4 text-sm">
            <div><dt className="text-muted-foreground">Region</dt><dd>{service.region}</dd></div>
            <div><dt className="text-muted-foreground">Last recorded latency</dt><dd>{service.latency} ms</dd></div>
            <div><dt className="text-muted-foreground">Status</dt><dd>{service.health}</dd></div>
          </dl>
        )}
      </Drawer>
    </WorkflowPreview>
  )
}
