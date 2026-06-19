import { useEffect, useRef, useState } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'
import { useDebounce } from './useDebounce'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState(() => {
    if (typeof window === 'undefined') return ''

    return new URLSearchParams(window.location.search).get('q') ?? ''
  })
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const debouncedQuery = useDebounce(query, 300)
  const requestIdRef = useRef(0)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const url = new URL(window.location.href)

    if (query) {
      url.searchParams.set('q', query)
    } else {
      url.searchParams.delete('q')
    }

    window.history.replaceState(null, '', url)
  }, [query])

  useEffect(() => {
    const requestId = ++requestIdRef.current
    let isActive = true

    async function performSearch() {
      setIsLoading(true)
      setError(null)

      try {
        const items = await searchItems(debouncedQuery)

        if (isActive && requestId === requestIdRef.current) {
          setResults(items)
        }
      } catch (err) {
        if (isActive && requestId === requestIdRef.current) {
          const message = err instanceof Error ? err.message : 'Something went wrong while searching.'
          setError(message)
          setResults([])
        }
      } finally {
        if (isActive && requestId === requestIdRef.current) {
          setIsLoading(false)
        }
      }
    }

    performSearch()

    return () => {
      isActive = false
    }
  }, [debouncedQuery])

  return { query, setQuery, results, isLoading, error }
}
