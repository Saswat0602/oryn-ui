export const operationServices = [
  { id: 'gateway', name: 'API Gateway', region: 'US East', latency: 82, health: 'Operational', day: 17 },
  { id: 'billing', name: 'Billing Workers', region: 'US East', latency: 304, health: 'Degraded', day: 18 },
  { id: 'search', name: 'Search Index', region: 'EU West', latency: 145, health: 'Operational', day: 19 },
  { id: 'events', name: 'Event Pipeline', region: 'EU West', latency: 214, health: 'Monitoring', day: 20 },
  { id: 'session', name: 'Session Store', region: 'US East', latency: 66, health: 'Operational', day: 20 },
]

export const operationsColumns = [
  { key: 'name', header: 'Service' },
  { key: 'region', header: 'Region' },
  { key: 'latency', header: 'Latency (ms)' },
  { key: 'health', header: 'Status' },
]

export const defaultTablePreview = { searchable: true, selectable: true }

export function operationsTableCode(options: typeof defaultTablePreview, sourceCopy = false) {
  const importPath = sourceCopy ? './components/ui/oryn/data-table' : 'oryn-ui/data-table'
  return `import { DataTable } from '${importPath}'
import 'oryn-ui/styles.css'

const rows = ${JSON.stringify(operationServices, null, 2)}
const columns = ${JSON.stringify(operationsColumns, null, 2)}

export default function ServiceHealthTable() {
  return (
    <DataTable
      data={rows}
      columns={columns}
      rowKey="id"
      searchable={${options.searchable}}
      selectable={${options.selectable}}
    />
  )
}`
}
