import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { PROPERTIES, type Property } from '../data'

type ListingsContextValue = {
  properties: Property[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  findProperty: (slug: string | undefined) => Property | undefined
}

const ListingsContext = createContext<ListingsContextValue | null>(null)

/** Loads live listings from the API and keeps the public pages in sync. */
export function ListingsProvider({ children }: { children: ReactNode }) {
  const [properties, setProperties] = useState<Property[]>(PROPERTIES)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/properties', { cache: 'no-store' })
      if (!res.ok) throw new Error('Could not load listings.')
      const data = (await res.json()) as { properties?: Property[] }
      if (Array.isArray(data.properties)) setProperties(data.properties)
      setError(null)
    } catch {
      // Keep the built-in listings if the API is unreachable.
      setError('Could not load the latest listings.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const value = useMemo<ListingsContextValue>(
    () => ({
      properties,
      loading,
      error,
      refresh,
      findProperty: (slug) => properties.find((p) => p.slug === slug),
    }),
    [properties, loading, error, refresh],
  )

  return <ListingsContext.Provider value={value}>{children}</ListingsContext.Provider>
}

export function useListings() {
  const value = useContext(ListingsContext)
  if (!value) throw new Error('useListings must be used inside ListingsProvider')
  return value
}
