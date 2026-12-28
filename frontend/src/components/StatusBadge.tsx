import { STATUSES } from '../briefTools'
import type { Status } from '../types'

const STYLES: Record<Status, string> = {
  confirmed: 'border-confirmed/30 bg-confirmed-bg text-confirmed',
  unclear: 'border-unclear/40 bg-unclear-bg text-unclear-text',
  missing: 'border-missing/30 bg-missing-bg text-missing',
}

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-bold ${STYLES[status]}`}>
      <span aria-hidden>{STATUSES[status].symbol}</span>
      {STATUSES[status].name.toUpperCase()}
    </span>
  )
}