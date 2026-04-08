import { createContext, useContext } from 'react'

export const SearchContext = createContext<string>('')

export function useSearchTerm(): string {
  return useContext(SearchContext)
}
