import React, { StrictMode } from 'react'
import { render, fireEvent } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { describe, it, expect } from 'vitest'
import { axe } from 'vitest-axe'

import { Table, TableHeader, TableBody, TableRow, TableCell, TableHead } from '../../src/components/data/table'
import { DataTable } from '../../src/components/data/data-table'
import { Chart } from '../../src/components/data/chart'
import { StatCard } from '../../src/components/data/stat-card'
import { Timeline } from '../../src/components/data/timeline'
import { TreeView } from '../../src/components/data/tree-view'

describe('Data Display Domain Smoke & Accessibility Suite', () => {
  it('renders standard Table primitives with accessible scope', async () => {
    const { container, getByText, getAllByRole } = render(
      <StrictMode>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Service</TableHead>
              <TableHead>Uptime</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>API Gateway</TableCell>
              <TableCell>99.98%</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </StrictMode>
    )
    expect(getByText('API Gateway')).toBeDefined()
    expect(getByText('99.98%')).toBeDefined()

    const colHeaders = getAllByRole('columnheader')
    expect(colHeaders.length).toBe(2)
    expect(colHeaders[0].getAttribute('scope')).toBe('col')
    expect(colHeaders[1].getAttribute('scope')).toBe('col')

    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('renders high-level Table with sorting and row selection', async () => {
    const testData = [
      { id: '1', service: 'Redis Cache', latency: 2 },
      { id: '2', service: 'Postgres DB', latency: 15 }
    ]
    const { container, getByText, getAllByRole, getByLabelText } = render(
      <StrictMode>
        <Table
          data={testData}
          columns={[
            { key: 'service', header: 'Service Name', sortable: true },
            { key: 'latency', header: 'Latency (ms)', sortable: true }
          ]}
          sortable
          selectable
        />
      </StrictMode>
    )
    expect(getByText('Redis Cache')).toBeDefined()
    expect(getByText('Postgres DB')).toBeDefined()

    // Assert scope and aria-sort
    const headers = getAllByRole('columnheader')
    expect(headers[0].getAttribute('scope')).toBe('col') // Select all checkbox header
    expect(headers[1].getAttribute('aria-sort')).toBe('none')

    // Click to sort by service name
    fireEvent.click(getByText('Service Name'))
    expect(headers[1].getAttribute('aria-sort')).toBe('ascending')

    // Verify row checkboxes have accessible labels
    const selectAllCheckbox = getByLabelText('Select all rows')
    expect(selectAllCheckbox).toBeDefined()
    const row1Checkbox = getByLabelText('Select row 1')
    expect(row1Checkbox).toBeDefined()

    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('renders DataTable with sorting and search data', async () => {
    const { container, getByText, getAllByRole, getByLabelText } = render(
      <StrictMode>
        <DataTable
          data={[
            { id: '1', name: 'Auth Pod', latency: '12ms' },
            { id: '2', name: 'Database Replica', latency: '4ms' }
          ]}
          columns={[
            { key: 'name', header: 'Service' },
            { key: 'latency', header: 'Latency' }
          ]}
        />
      </StrictMode>
    )
    expect(getByText('Auth Pod')).toBeDefined()
    expect(getByText('12ms')).toBeDefined()

    const headers = getAllByRole('columnheader')
    expect(headers[0].getAttribute('scope')).toBe('col')
    expect(headers[0].getAttribute('aria-sort')).toBe('none')

    // Find sort button by aria-label
    const sortBtn = getByLabelText('Sort by Service in ascending order')
    expect(sortBtn).toBeDefined()
    fireEvent.click(sortBtn)

    expect(headers[0].getAttribute('aria-sort')).toBe('ascending')

    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('renders Chart component with accessible svg role and label', async () => {
    const { container, getByRole } = render(
      <StrictMode>
        <Chart
          data={[
            { label: 'Jan', value: 100 },
            { label: 'Feb', value: 180 }
          ]}
        />
      </StrictMode>
    )
    expect(container.firstChild).toBeDefined()

    const svg = getByRole('img')
    expect(svg).toBeDefined()
    expect(svg.getAttribute('aria-label')).toContain('Area chart visualization')

    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('renders StatCard with trend indicators and values', async () => {
    const { container, getByText } = render(
      <StrictMode>
        <StatCard
          title="Monthly Recurring Revenue"
          value="$48,250"
          trend={{ direction: 'up', value: '+14.2%', label: 'vs last month' }}
          description="Gross SaaS subscriptions"
        />
      </StrictMode>
    )
    expect(getByText('Monthly Recurring Revenue')).toBeDefined()
    expect(getByText('$48,250')).toBeDefined()
    expect(getByText('+14.2%')).toBeDefined()
    expect(getByText(/increased by/i)).toBeDefined()

    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('renders Timeline with chronological steps and passes a11y', async () => {
    const { container, getByText, getByRole, getAllByRole } = render(
      <StrictMode>
        <Timeline
          items={[
            {
              id: '1',
              title: 'Pull Request Merged',
              description: 'feat(core): add button group',
              time: '10:30 AM',
              status: 'completed'
            },
            {
              id: '2',
              title: 'Automated CI Verification',
              description: 'Running unit & a11y tests',
              time: '10:32 AM',
              status: 'current'
            },
            {
              id: '3',
              title: 'Deployment Failed',
              description: 'Container health check failed',
              time: '10:35 AM',
              status: 'error'
            }
          ]}
        />
      </StrictMode>
    )
    expect(getByText('Pull Request Merged')).toBeDefined()
    expect(getByText('Automated CI Verification')).toBeDefined()
    expect(getByText('Deployment Failed')).toBeDefined()
    expect(getByRole('list')).toBeDefined()
    expect(getAllByRole('listitem').length).toBe(3)

    const ssr = renderToString(
      <Timeline items={[{ title: 'SSR Step', status: 'error' }]} />
    )
    expect(ssr).toContain('SSR Step')
    expect(ssr).toContain('bg-destructive')

    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('renders TreeView with branch expansion', async () => {
    const { container, getByText, getAllByRole } = render(
      <StrictMode>
        <TreeView
          data={[
            {
              id: 'folder-1',
              label: 'src',
              children: [
                { id: 'file-1', label: 'index.ts' },
                { id: 'file-2', label: 'core.ts' }
              ]
            }
          ]}
          defaultExpandedIds={['folder-1']}
        />
      </StrictMode>
    )
    expect(getByText('src')).toBeDefined()
    expect(getByText('index.ts')).toBeDefined()

    const treeitems = getAllByRole('treeitem')
    expect(treeitems.length).toBe(3)
    expect(treeitems[0].getAttribute('tabindex')).toBe('0')
    expect(treeitems[1].getAttribute('tabindex')).toBe('-1')

    // Navigate down with ArrowDown
    fireEvent.keyDown(treeitems[0], { key: 'ArrowDown' })

    const results = await axe(container)
    expect(results.violations).toEqual([])
  })
})


describe('DataTable record selection', () => {
  const columns = [{ key: 'name', header: 'Service' }]
  const data = [{ key: 'b', name: 'Beta' }, { key: 'a', name: 'Alpha' }]
  const rowKey = (item: (typeof data)[number]) => item.key

  it('keeps a selected record through sorting, filtering, pagination and refreshed data', () => {
    const { getByRole, getByLabelText, getByText, rerender } = render(
      <DataTable data={data} columns={columns} rowKey={rowKey} selectable pageSize={1} />
    )
    fireEvent.click(getByRole('checkbox', { name: 'Select row 1' }))
    expect(getByRole('checkbox', { name: 'Select row 1' }).getAttribute('aria-checked')).toBe('true')

    fireEvent.click(getByText('Service'))
    expect(getByText('Alpha')).toBeDefined()
    expect(getByRole('checkbox', { name: 'Select row 1' }).getAttribute('aria-checked')).toBe('false')
    fireEvent.click(getByRole('button', { name: 'Next page' }))
    expect(getByText('Beta')).toBeDefined()
    expect(getByRole('checkbox', { name: 'Select row 1' }).getAttribute('aria-checked')).toBe('true')

    fireEvent.change(getByLabelText('Search table'), { target: { value: 'Beta' } })
    rerender(<DataTable data={[...data].reverse().map((row) => ({ ...row }))} columns={columns} rowKey={rowKey} selectable pageSize={1} />)
    expect(getByRole('checkbox', { name: 'Select row 1' }).getAttribute('aria-checked')).toBe('true')
  })

  it('disables selection for missing and duplicate keys', () => {
    const { getAllByRole } = render(
      <DataTable data={[{ id: 'same', name: 'Alpha' }, { id: 'same', name: 'Beta' }, { name: 'Gamma' }]} columns={columns} selectable />
    )
    expect(getAllByRole('checkbox').every((checkbox) => checkbox.hasAttribute('disabled'))).toBe(true)
  })

  it.each([1000, 10000])('records virtualized render, filter, and sort timings for %i rows', (count) => {
    const rows = Array.from({ length: count }, (_, id) => ({ id, name: `Service ${count - id}` }))
    const start = performance.now()
    const { getByLabelText, getByText } = render(<DataTable data={rows} columns={columns} virtualized />)
    const mounted = performance.now()
    fireEvent.change(getByLabelText('Search table'), { target: { value: 'Service 1' } })
    const filtered = performance.now()
    fireEvent.click(getByText('Service'))
    const sorted = performance.now()
    console.info(`DataTable ${count} rows: mount ${(mounted - start).toFixed(1)}ms, filter ${(filtered - mounted).toFixed(1)}ms, sort ${(sorted - filtered).toFixed(1)}ms`)
  })
})

it('exposes a titled chart with keyboard, touch, and table alternatives', async () => {
  const { container, getByRole, getByText, queryByText } = render(
    <Chart
      title="Monthly margin"
      summary="Margin went below zero in February."
      unit="%"
      data={[{ label: 'Jan', value: 2 }, { label: 'Feb', value: -3 }, { label: 'Mar', value: null }]}
    />
  )
  const chart = getByRole('img', { name: 'Monthly margin' })
  const descriptionId = chart.getAttribute('aria-describedby')
  expect(document.getElementById(descriptionId!)?.textContent).toBe('Margin went below zero in February.')
  const explore = getByRole('button', { name: 'Explore chart points' })
  fireEvent.click(explore)
  fireEvent.keyDown(explore, { key: 'ArrowRight' })
  expect(getByText('-3 %')).toBeDefined()
  fireEvent.click(getByRole('button', { name: 'Next point' }))
  expect(getByText('No value')).toBeDefined()
  fireEvent.keyDown(explore, { key: 'Escape' })
  expect(explore.getAttribute('aria-expanded')).toBe('false')
  expect(queryByText('No value')).toBeNull()

  fireEvent.click(getByRole('button', { name: 'Show chart data' }))
  expect(getByRole('table', { name: 'Monthly margin data' })).toBeDefined()
  expect(getByRole('cell', { name: '-3 %' })).toBeDefined()
  expect(getByRole('cell', { name: 'No value' })).toBeDefined()
  expect((await axe(container)).violations).toEqual([])
})
