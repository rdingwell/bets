import { createContext, useContext } from 'react'
import type { ResourceIndex } from './bundle_resource_index'

type ResourceNavigation = {
  index: ResourceIndex
  navigateTo: (resource: any) => void
  /** Resource id currently being navigated to -- panels should auto-expand to reveal it. */
  highlightedId: string | null
}

const defaultNav: ResourceNavigation = {
  index: new Map(),
  navigateTo: () => {},
  highlightedId: null,
}

export const ResourceIndexContext = createContext<ResourceNavigation>(defaultNav)

export function useResourceNav(): ResourceNavigation {
  return useContext(ResourceIndexContext)
}
