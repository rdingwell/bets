import {
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
} from 'lucide-react'

export function StatusPill({ status }: { status: string }) {
  const normalized = status?.toLowerCase()
  const color =
    normalized === 'completed'
      ? 'text-emerald-700 bg-emerald-50'
      : normalized === 'running' || normalized === 'processing'
        ? 'text-blue-700 bg-blue-50'
        : normalized === 'failed'
          ? 'text-red-700 bg-red-50'
          : normalized === 'queued' || normalized === 'pending'
            ? 'text-amber-700 bg-amber-50'
            : 'text-gray-700 bg-gray-50'

  const Icon =
    normalized === 'completed'
      ? CheckCircle
      : normalized === 'running' || normalized === 'processing'
        ? Clock
        : normalized === 'failed'
          ? XCircle
          : normalized === 'queued' || normalized === 'pending'
            ? Clock
            : AlertCircle

  return (
    <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium ${color}`}>
      <Icon className="w-4 h-4 shrink-0" />
      <span className="capitalize">{normalized || 'unknown'}</span>
    </div>
  )
}

