import { useEffect } from 'react'
import { useResourceNav } from './resource_index_context'

/**
 * Auto-expand a panel section when the highlighted resource is beyond the visible slice.
 * Returns whether the section should be force-expanded due to navigation.
 */
export function useAutoExpand(
  items: any[],
  visibleCount: number,
  isExpanded: boolean,
  setExpanded: (v: boolean) => void
): void {
  const { highlightedId } = useResourceNav()

  useEffect(() => {
    if (!highlightedId || isExpanded) return

    const idx = items.findIndex(
      (r) => typeof r?.id === 'string' && r.id === highlightedId
    )
    if (idx >= visibleCount) {
      setExpanded(true)
    }
  }, [highlightedId, items, visibleCount, isExpanded, setExpanded])
}

/**
 * For panels using a Set<string> for per-sub-section expansion.
 * Checks if highlightedId is in the given items and beyond the visible slice.
 */
export function useAutoExpandSet(
  sectionKey: string,
  items: any[],
  visibleCount: number,
  expandedSet: Set<string>,
  setExpandedSet: (fn: (prev: Set<string>) => Set<string>) => void
): void {
  const { highlightedId } = useResourceNav()

  useEffect(() => {
    if (!highlightedId || expandedSet.has(sectionKey)) return

    const idx = items.findIndex(
      (r) => typeof r?.id === 'string' && r.id === highlightedId
    )
    if (idx >= visibleCount) {
      setExpandedSet((prev) => {
        const next = new Set(prev)
        next.add(sectionKey)
        return next
      })
    }
  }, [highlightedId, sectionKey, items, visibleCount, expandedSet, setExpandedSet])
}
