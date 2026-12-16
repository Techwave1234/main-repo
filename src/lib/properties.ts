import { LAND_TYPES, PROPERTY_TYPES, SORT_OPTIONS, type Property, type SortKey } from '../data'

export type ListingsMode = 'buy' | 'rent'

export type Filters = {
  q: string
  purpose: string
  state: string
  city: string
  type: string
  title: string
  beds: string
  min: string
  max: string
  sort: SortKey
}

export const FILTER_KEYS = ['q', 'purpose', 'state', 'city', 'type', 'title', 'beds', 'min', 'max', 'sort'] as const
export type FilterKey = (typeof FILTER_KEYS)[number]

export function readFilters(params: URLSearchParams, mode: ListingsMode): Filters {
  const purpose = params.get('purpose') ?? ''
  const sort = params.get('sort') ?? ''
  return {
    q: params.get('q') ?? '',
    purpose: mode === 'buy' && (purpose === 'Buy House' || purpose === 'Buy Land') ? purpose : '',
    state: params.get('state') ?? '',
    city: params.get('city') ?? '',
    type: params.get('type') ?? '',
    title: params.get('title') ?? '',
    beds: params.get('beds') ?? '',
    min: params.get('min') ?? '',
    max: params.get('max') ?? '',
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? (sort as SortKey) : 'featured',
  }
}

export function typeOptionsFor(mode: ListingsMode, purpose: string): readonly string[] {
  if (mode === 'buy' && purpose === 'Buy Land') return LAND_TYPES
  if (mode === 'buy' && purpose === 'Buy House') return PROPERTY_TYPES.filter((t) => !LAND_TYPES.includes(t))
  if (mode === 'rent') return PROPERTY_TYPES.filter((t) => !LAND_TYPES.includes(t))
  return PROPERTY_TYPES
}

export function filterProperties(properties: Property[], filters: Filters, mode: ListingsMode): Property[] {
  const q = filters.q.trim().toLowerCase()
  const terms = q.split(/\s+/).filter(Boolean)
  const min = filters.min ? Number(filters.min) : 0
  const max = filters.max ? Number(filters.max) : 0
  const beds = filters.beds ? Number(filters.beds) : 0

  const list = properties.filter((p) => {
    if (mode === 'rent' ? p.purpose !== 'Rent' : p.purpose === 'Rent') return false
    if (filters.purpose && p.purpose !== filters.purpose) return false
    if (filters.state && p.state !== filters.state) return false
    if (filters.city && p.city !== filters.city) return false
    if (filters.type && p.type !== filters.type) return false
    if (filters.title) {
      // Gazette is the public notice tied to excision-backed land.
      if (filters.title === 'Gazette' ? p.titleType !== 'Excision' : p.titleType !== filters.title) return false
    }
    if (beds && p.beds < beds) return false
    if (min && p.price < min) return false
    if (max && p.price > max) return false
    if (terms.length) {
      const haystack = [p.title, p.summary, p.neighborhood, p.city, p.state, p.type, p.titleType, p.purpose].join(' ').toLowerCase()
      if (!terms.every((t) => haystack.includes(t))) return false
    }
    return true
  })

  const byNewest = (a: Property, b: Property) => b.listed.localeCompare(a.listed)
  switch (filters.sort) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price)
    case 'newest':
      return list.sort(byNewest)
    default:
      return list.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || Number(b.verified) - Number(a.verified) || byNewest(a, b))
  }
}

export function activeFilterCount(filters: Filters, mode: ListingsMode) {
  let n = 0
  if (filters.q.trim()) n++
  if (mode === 'buy' && filters.purpose) n++
  if (filters.state) n++
  if (filters.city) n++
  if (filters.type) n++
  if (filters.title) n++
  if (filters.beds) n++
  if (filters.min) n++
  if (filters.max) n++
  return n
}

export function activeChips(filters: Filters, mode: ListingsMode) {
  const chips: { key: FilterKey; label: string }[] = []
  if (filters.q.trim()) chips.push({ key: 'q', label: `“${filters.q.trim()}”` })
  if (mode === 'buy' && filters.purpose) chips.push({ key: 'purpose', label: filters.purpose })
  if (filters.state) chips.push({ key: 'state', label: filters.state })
  if (filters.city) chips.push({ key: 'city', label: filters.city })
  if (filters.type) chips.push({ key: 'type', label: filters.type })
  if (filters.title) chips.push({ key: 'title', label: filters.title })
  if (filters.beds) chips.push({ key: 'beds', label: `${filters.beds}+ bedrooms` })
  if (filters.min) chips.push({ key: 'min', label: `Min ₦${Number(filters.min).toLocaleString('en-US')}` })
  if (filters.max) chips.push({ key: 'max', label: `Max ₦${Number(filters.max).toLocaleString('en-US')}` })
  return chips
}
