import Link from 'next/link'
import { OperationsDashboard } from '@/lib/examples/operations-dashboard'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Operations Dashboard',
  description: 'An interactive service reliability dashboard with filters and an incident inspector.',
  path: '/docs/examples/operations-dashboard',
})

export default function OperationsDashboardPage() {
  return (
    <article className="min-w-0 space-y-5 pb-12">
      <Link href="/docs/examples" className="text-sm text-muted-foreground hover:text-foreground">Application patterns</Link>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Operations Dashboard</h1>
        <p className="mt-2 text-sm text-muted-foreground">Review service health, filter by region, and inspect results. The code tab exports the table settings.</p>
      </header>
      <OperationsDashboard />
    </article>
  )
}
