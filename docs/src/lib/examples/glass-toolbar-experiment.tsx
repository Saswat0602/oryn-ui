'use client'

import { useState } from 'react'
import { Button } from 'oryn-ui/button'
import { Chart } from 'oryn-ui/chart'
import styles from './glass-toolbar-experiment.module.css'

const telemetry = [
  { label: '09:00', latency: 91, success: 99.4 },
  { label: '10:00', latency: 98, success: 99.2 },
  { label: '11:00', latency: 132, success: 98.7 },
  { label: '12:00', latency: 112, success: 99.0 },
  { label: '13:00', latency: 96, success: 99.5 },
]

export function GlassToolbarExperiment() {
  const [metric, setMetric] = useState<'latency' | 'success'>('latency')
  const [solid, setSolid] = useState(false)
  const title = metric === 'latency' ? 'Gateway latency' : 'Successful requests'
  return (
    <div className={styles.canvas}>
      <div role="group" aria-label="Analytics toolbar" className={styles.toolbar} data-solid={solid || undefined}>
        <span className="text-sm font-semibold">Gateway telemetry</span>
        <div className="flex flex-wrap items-center gap-1">
          <Button size="sm" variant={metric === 'latency' ? 'secondary' : 'ghost'} aria-pressed={metric === 'latency'}
            onClick={() => setMetric('latency')}>Latency</Button>
          <Button size="sm" variant={metric === 'success' ? 'secondary' : 'ghost'} aria-pressed={metric === 'success'}
            onClick={() => setMetric('success')}>Success rate</Button>
          <Button size="sm" variant={solid ? 'secondary' : 'ghost'} aria-pressed={solid}
            onClick={() => setSolid(!solid)}>Solid background</Button>
        </div>
      </div>
      <Chart type="area" title={title} unit={metric === 'latency' ? 'ms' : '%'}
        summary={metric === 'latency' ? 'Latency peaked at 11:00.' : 'Success rate recovered after 11:00.'}
        data={telemetry.map((point) => ({ label: point.label, value: point[metric] }))}
      />
    </div>
  )
}
