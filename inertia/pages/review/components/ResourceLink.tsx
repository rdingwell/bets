import type { FC } from 'react'
import { useResourceNav } from '../lib/resource_index_context'
import { resolveReference } from '../lib/bundle_resource_index'

type Props = {
  reference: any
}

const ResourceLink: FC<Props> = ({ reference }) => {
  const { index, navigateTo } = useResourceNav()

  if (!reference || typeof reference !== 'object') return <span>—</span>

  const display =
    typeof reference.display === 'string' && reference.display.trim()
      ? reference.display.trim()
      : typeof reference.reference === 'string' && reference.reference
        ? reference.reference
        : '—'

  const resolved = resolveReference(index, reference)

  if (!resolved) return <span>{display}</span>

  return (
    <button
      type="button"
      className="text-blue-700 hover:text-blue-900 hover:underline text-left font-medium"
      onClick={() => navigateTo(resolved)}
    >
      {display}
    </button>
  )
}

export default ResourceLink
