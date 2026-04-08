import type { FC } from 'react'
import { useSearchTerm } from '../lib/search_context'

type Props = { text: string }

const Highlight: FC<Props> = ({ text }) => {
  const term = useSearchTerm()
  if (!term || !text) return <>{text}</>

  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'))

  if (parts.length === 1) return <>{text}</>

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === term.toLowerCase() ? (
          <mark key={i} className="bg-yellow-200/70 rounded px-0.5">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}

export default Highlight
