import { House, KeyRound, LandPlot, Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'

import { CITIES_BY_STATE, HOUSE_TYPES, LAND_TYPES, PRICE_RANGES, PURPOSES, RENT_PRICE_RANGES, STATES, type Purpose } from '../data'
import { cx } from '../lib/cx'
import { Button } from './Button'
import { Select } from './Field'

const PURPOSE_ICONS: Record<Purpose, typeof House> = {
  'Buy House': House,
  'Buy Land': LandPlot,
  Rent: KeyRound,
}

const TITLE_FILTERS = [
  { value: '', label: 'All Titles' },
  { value: 'C of O', label: 'C of O' },
  { value: "Governor's Consent", label: "Governor's Consent" },
  { value: 'Gazette', label: 'Gazette' },
] as const

const labelClass = 'mb-1.5 block text-[10.5px] font-bold tracking-[0.16em] text-muted uppercase'

/** Home hero smart search: purpose tabs plus state, city, type and budget. */
export function SearchBar({ className }: { className?: string }) {
  const navigate = useNavigate()
  const [purpose, setPurpose] = useState<Purpose>('Buy House')
  const [state, setState] = useState('')
  const [city, setCity] = useState('')
  const [type, setType] = useState('')
  const [title, setTitle] = useState('')
  const [rangeIdx, setRangeIdx] = useState(0)

  const cities = state ? (CITIES_BY_STATE[state] ?? []) : []
  const types = purpose === 'Buy Land' ? LAND_TYPES : HOUSE_TYPES
  const ranges = purpose === 'Rent' ? RENT_PRICE_RANGES : PRICE_RANGES

  function choosePurpose(next: Purpose) {
    setPurpose(next)
    setType('')
    setRangeIdx(0)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (purpose !== 'Rent') params.set('purpose', purpose)
    if (state) params.set('state', state)
    if (city) params.set('city', city)
    if (type) params.set('type', type)
    if (title) params.set('title', title)
    const range = ranges[rangeIdx]
    if (range.min) params.set('min', String(range.min))
    if (range.max) params.set('max', String(range.max))
    const query = params.toString()
    navigate(`${purpose === 'Rent' ? '/rent' : '/buy'}${query ? `?${query}` : ''}`)
  }

  return (
    <form
      onSubmit={submit}
      aria-label="Search properties"
      className={cx('relative rounded-[24px] border border-white/80 bg-surface/95 p-4 shadow-[var(--shadow-float)] backdrop-blur-xl md:p-5', className)}
    >
      <span aria-hidden className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Property purpose" className="grid grid-cols-3 gap-1 rounded-[22px] border border-charcoal/6 bg-canvas-2/80 p-1.5 sm:flex sm:flex-wrap sm:rounded-full">
          {PURPOSES.map((p) => {
            const Icon = PURPOSE_ICONS[p]
            const selected = purpose === p
            return (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => choosePurpose(p)}
                className={cx(
                  'round inline-flex h-10 items-center justify-center gap-2 rounded-full px-2 text-[13px] font-semibold transition-[background-color,color,box-shadow] duration-[var(--duration-fast)] sm:px-4 sm:text-sm',
                  selected
                    ? 'bg-gradient-to-b from-brand-2 to-brand text-white shadow-[0_10px_20px_-14px_rgb(6_78_59/0.95)]'
                    : 'text-ink-2 hover:bg-surface hover:text-brand',
                )}
              >
                <Icon className="hidden size-4 sm:block" aria-hidden />
                {p}
              </button>
            )
          })}
        </div>
        <p className="hidden items-center gap-2 text-xs font-semibold text-muted lg:flex">
          <span className="inline-block size-1.5 rounded-full bg-gold" aria-hidden />
          {purpose === 'Rent' ? 'Homes, flats & commercial space' : purpose === 'Buy Land' ? 'Dry land & estate plots with checked titles' : 'Duplexes, bungalows, flats & commercial'}
        </p>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1.05fr_1.05fr_1fr_1fr_1fr_auto] xl:items-end">
        <div>
          <label htmlFor="search-state" className={labelClass}>
            State
          </label>
          <Select
            id="search-state"
            value={state}
            onChange={(e) => {
              setState(e.target.value)
              setCity('')
            }}
          >
            <option value="">All 36 states + FCT</option>
            {STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="search-city" className={labelClass}>
            City / Neighbourhood
          </label>
          <Select id="search-city" value={city} disabled={!state} onChange={(e) => setCity(e.target.value)}>
            <option value="">{state ? 'All cities & areas' : 'Select a state first'}</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="search-type" className={labelClass}>
            Property type
          </label>
          <Select id="search-type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Any property type</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="search-title" className={labelClass}>
            Title type
          </label>
          <Select id="search-title" value={title} onChange={(e) => setTitle(e.target.value)}>
            {TITLE_FILTERS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="search-budget" className={labelClass}>
            Budget (₦)
          </label>
          <Select id="search-budget" value={rangeIdx} onChange={(e) => setRangeIdx(Number(e.target.value))}>
            {ranges.map((r, i) => (
              <option key={r.label} value={i}>
                {r.label}
              </option>
            ))}
          </Select>
        </div>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          icon={<Search className="size-[18px]" aria-hidden />}
          className="h-11 w-full px-7 sm:col-span-2 lg:col-span-1 xl:w-auto"
        >
          Search
        </Button>
      </div>
    </form>
  )
}
