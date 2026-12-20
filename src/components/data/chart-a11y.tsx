"use client"

import * as React from 'react'
import { Button } from '../core/button'

export interface ChartAccessibilityProps {
  /** A chart-specific name, such as "Monthly recurring revenue". */
  title?: string
  /** A short description of the main trend or comparison. */
  summary?: string
  /** Unit shown next to each numeric reading in the data explorer. */
  unit?: string
}

interface ChartReadings extends ChartAccessibilityProps {
  data: ReadonlyArray<Record<string, unknown>>
  index: string
  categories: readonly string[]
  formatValue?: (value: number) => string
}

interface ChartLabels extends ChartAccessibilityProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
}

export function useChartAccessibility(labels: ChartLabels, defaultLabel: string) {
  const id = React.useId()
  const { title, summary, unit } = labels
  return {
    svgProps: {
      role: 'img',
      'aria-label': labels['aria-label'] ?? title ?? defaultLabel,
      'aria-labelledby': labels['aria-labelledby'] ?? (title ? `${id}-title` : undefined),
      'aria-describedby': [labels['aria-describedby'], summary && `${id}-summary`].filter(Boolean).join(' ') || undefined,
    },
    description: <>
      {title && <title id={`${id}-title`}>{title}</title>}
      {summary && <desc id={`${id}-summary`}>{summary}</desc>}
    </>,
    readingsLabel: title ?? labels['aria-label'] ?? defaultLabel,
    unit,
  }
}

export function ChartDataExplorer({ data, index, categories, title, unit, formatValue }: ChartReadings) {
  const id = React.useId()
  const trigger = React.useRef<HTMLButtonElement>(null)
  const [active, setActive] = React.useState<number | null>(null)
  const [showTable, setShowTable] = React.useState(false)
  if (!data.length || !categories.length) return null

  const cursor = active === null ? null : Math.min(active, data.length - 1)
  const reading = cursor === null ? null : data[cursor]
  const format = (value: unknown) => {
    if (value === null || value === undefined || value === '') return 'No value'
    const numeric = Number(value)
    if (!Number.isFinite(numeric)) return 'No value'
    const formatted = formatValue ? formatValue(numeric) : numeric.toLocaleString()
    return unit ? `${formatted} ${unit}` : formatted
  }
  function move(steps: number) {
    setActive((current) => Math.max(0, Math.min((current ?? 0) + steps, data.length - 1)))
  }
  function navigate(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && cursor !== null) {
      event.stopPropagation()
      setActive(null)
      trigger.current?.focus()
      return
    }
    if (cursor === null) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') move(1)
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') move(-1)
    else if (event.key === 'Home') setActive(0)
    else if (event.key === 'End') setActive(data.length - 1)
    else return
    event.preventDefault()
  }

  return (
    <div className="mt-3 w-full space-y-2 text-xs" onKeyDown={navigate}>
      <div className="flex flex-wrap gap-2">
        <Button ref={trigger} size="sm" variant="outline" aria-expanded={cursor !== null} aria-controls={id}
          onClick={() => setActive(cursor === null ? 0 : null)}>
          Explore chart points
        </Button>
        <Button size="sm" variant="outline" aria-expanded={showTable} aria-controls={`${id}-table`}
          onClick={() => setShowTable((value) => !value)}>
          {showTable ? 'Hide chart data' : 'Show chart data'}
        </Button>
      </div>
      <div id={id} hidden={!reading}>
        {reading && cursor !== null && (
          <>
            <div className="rounded-lg border border-border p-2" aria-live="polite">
              <span className="font-medium">{String(reading[index] ?? cursor + 1)}</span>
              <dl className="mt-1 grid grid-cols-[1fr_auto] gap-x-4">
                {categories.map((key) => (
                  <React.Fragment key={key}><dt>{key}</dt><dd>{format(reading[key])}</dd></React.Fragment>
                ))}
              </dl>
            </div>
            <div className="mt-2 flex gap-2">
              <Button size="sm" variant="ghost" disabled={cursor === 0} onClick={() => move(-1)}>Previous point</Button>
              <Button size="sm" variant="ghost" disabled={cursor === data.length - 1} onClick={() => move(1)}>Next point</Button>
            </div>
          </>
        )}
      </div>
      <div id={`${id}-table`} hidden={!showTable} className="overflow-x-auto">
        {showTable && (
          <table className="w-full text-left">
            <caption className="sr-only">{title} data</caption>
            <thead><tr><th scope="col" className="p-2">{index}</th>{categories.map((key) => <th key={key} scope="col" className="p-2">{key}</th>)}</tr></thead>
            <tbody>{data.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-t border-border">
                <th scope="row" className="p-2 font-medium">{String(row[index] ?? rowIndex + 1)}</th>
                {categories.map((key) => <td key={key} className="p-2">{format(row[key])}</td>)}
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  )
}
