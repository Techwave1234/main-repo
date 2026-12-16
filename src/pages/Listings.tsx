import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import { Button, ButtonAnchor, ButtonLink } from '../components/Button'
import { Select } from '../components/Field'
import { PropertyCard } from '../components/PropertyCard'
import { PropertyFilters } from '../components/PropertyFilters'
import { SITE, SORT_OPTIONS } from '../data'
import { cx } from '../lib/cx'
import { whatsappUrl } from '../lib/format'
import { useListings } from '../lib/listings'
import {
  activeChips,
  activeFilterCount,
  filterProperties,
  readFilters,
  typeOptionsFor,
  type FilterKey,
  type ListingsMode,
} from '../lib/properties'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { WhatsAppIcon } from '../components/icons'

/** Buy (houses & land) and Rent listing pages. All filters live in the URL. */
export function Listings({ mode }: { mode: ListingsMode }) {
  const [params, setParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)
  const { properties } = useListings()
  const filters = useMemo(() => readFilters(params, mode), [params, mode])
  const results = useMemo(() => filterProperties(properties, filters, mode), [properties, filters, mode])
  const count = activeFilterCount(filters, mode)
  const chips = activeChips(filters, mode)

  useDocumentTitle(mode === 'buy' ? 'Buy Houses & Land in Nigeria' : 'Properties for Rent in Nigeria')

  function setFilter(key: FilterKey, value: string) {
    const next = new URLSearchParams(params)
    const put = (k: string, v: string) => {
      if (v === '' || (k === 'sort' && v === 'featured')) next.delete(k)
      else next.set(k, v)
    }
    if (key === 'state') {
      put('state', value)
      put('city', '')
    } else if (key === 'purpose') {
      put('purpose', value)
      if (filters.type && !typeOptionsFor(mode, value).includes(filters.type)) put('type', '')
      if (value === 'Buy Land') put('beds', '')
    } else if (key === 'type') {
      put('type', value)
      if (value === 'Dry Land' || value === 'Estate Plot') put('beds', '')
    } else if (key === 'min') {
      put('min', value)
      if (value && filters.max && Number(filters.max) <= Number(value)) put('max', '')
    } else if (key === 'max') {
      put('max', value)
      if (value && filters.min && Number(filters.min) >= Number(value)) put('min', '')
    } else {
      put(key, value)
    }
    setParams(next, { replace: true })
  }

  function removeChip(key: FilterKey) {
    setFilter(key, '')
  }

  function reset() {
    setParams(new URLSearchParams(), { replace: true })
  }

  const isBuy = mode === 'buy'
  const supportLink = whatsappUrl(SITE.whatsapp, `Hello ${SITE.name}, I could not find what I need on the ${isBuy ? 'Buy' : 'Rent'} page. Can you help me search?`)

  return (
    <div className="bg-canvas">
      {/* Page header band */}
      <section className="on-dark relative isolate overflow-hidden bg-gradient-to-br from-brand-2 via-brand to-brand-deep text-white">
        <span aria-hidden className="pointer-events-none absolute -top-28 right-[-60px] size-96 rounded-full bg-gold/20 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
        <div className="container-page relative py-9 md:py-12">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-white/65">
            <Link to="/" className="hover:text-gold-2">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="text-gold-2">{isBuy ? 'Buy' : 'Rent'}</span>
          </nav>
          <p className="eyebrow-light mt-5">Nationwide · 36 states + FCT Abuja</p>
          <h1 className="heading-xl mt-3 text-[clamp(2.1rem,1.4rem+2.2vw,3.2rem)] text-white">
            {isBuy ? 'Buy houses & land in Nigeria' : 'Homes & spaces for rent in Nigeria'}
          </h1>
          <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-white/70">
            {isBuy
              ? 'Filter by state, city, price, bedrooms, property type and land title status. Check the Verified Title badge before you book an inspection.'
              : 'Find flats, duplexes and commercial space to rent, with clear annual rent and direct WhatsApp contact with the agent.'}
          </p>
        </div>
      </section>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* Filters */}
        <aside className="lg:sticky lg:top-[132px] lg:self-start" aria-label="Property filters">
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            aria-controls="filter-panel"
            className="round flex h-12 w-full items-center justify-between gap-3 rounded-[16px] border border-charcoal/10 bg-surface px-4 text-[15px] font-semibold text-charcoal shadow-card lg:hidden"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="size-4 text-brand" aria-hidden />
              Filters
              {count > 0 && (
                <span className="round inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-gold px-1.5 text-xs font-bold text-charcoal tabular">{count}</span>
              )}
            </span>
            <ChevronDown className={cx('size-4 text-muted transition-transform', showFilters && 'rotate-180')} aria-hidden />
          </button>
          <div
            id="filter-panel"
            className={cx(
              'mt-3 rounded-[24px] border border-charcoal/8 bg-surface p-5 shadow-card lg:mt-0',
              !showFilters && 'hidden lg:block',
            )}
          >
            <PropertyFilters mode={mode} filters={filters} activeCount={count} onChange={setFilter} onReset={reset} />
          </div>
        </aside>

        {/* Results */}
        <section aria-label="Search results" className="min-w-0">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[15px] text-ink-2" role="status" aria-live="polite">
                <strong className="font-extrabold text-charcoal">{results.length}</strong> {results.length === 1 ? 'property' : 'properties'} found
              </p>
              <div className="flex items-center gap-2">
                <label htmlFor="sort" className="text-sm font-semibold text-ink-2">
                  Sort by
                </label>
                <div className="w-[190px]">
                  <Select id="sort" value={filters.sort} onChange={(e) => setFilter('sort', e.target.value)}>
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </div>

            {chips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {chips.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => removeChip(c.key)}
                    aria-label={`Remove filter: ${c.label}`}
                    className="round inline-flex h-8 items-center gap-1.5 rounded-full border border-brand/10 bg-brand-soft pr-2 pl-3 text-[13px] font-semibold text-brand hover:bg-brand/15"
                  >
                    {c.label}
                    <X className="size-3.5" aria-hidden />
                  </button>
                ))}
                <button type="button" onClick={reset} className="round inline-flex h-8 items-center rounded-full px-2.5 text-[13px] font-semibold text-muted underline-offset-2 hover:text-brand hover:underline">
                  Clear all
                </button>
              </div>
            )}
          </div>

          {results.length > 0 ? (
            <>
              <ul className="mt-5 grid gap-5 sm:grid-cols-2">
                {results.map((p) => (
                  <li key={p.slug}>
                    <PropertyCard property={p} className="h-full" />
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-[24px] border border-charcoal/8 bg-surface px-6 py-6 text-center shadow-card sm:flex-row sm:text-left">
                <div className="flex items-center gap-3">
                  <span className="round inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold-soft text-gold-ink">
                    <Search className="size-5" aria-hidden />
                  </span>
                  <p className="text-sm text-ink-2">
                    <strong className="block text-[15px] text-charcoal">Can’t find the right place?</strong>
                    Tell us what you want and our agents will search for you.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <ButtonAnchor href={supportLink} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="sm" icon={<WhatsAppIcon />}>
                    Chat on WhatsApp
                  </ButtonAnchor>
                  <ButtonLink to="/contact" variant="outline" size="sm">
                    Contact us
                  </ButtonLink>
                </div>
              </div>
            </>
          ) : (
            <div className="mt-5 flex flex-col items-center rounded-[24px] border border-charcoal/8 bg-surface px-6 py-14 text-center shadow-card">
              <span className="round mb-4 inline-flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand">
                <Search className="size-6" aria-hidden />
              </span>
              <h2 className="font-display text-2xl font-semibold text-charcoal">No properties match these filters</h2>
              <p className="mt-2 max-w-md text-[15px] text-muted">
                Try a wider price range, another state, or clear a filter. New listings are added every week.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <Button onClick={reset} variant="primary">
                  Clear all filters
                </Button>
                <ButtonAnchor href={supportLink} target="_blank" rel="noopener noreferrer" variant="whatsapp" icon={<WhatsAppIcon />}>
                  Chat on WhatsApp
                </ButtonAnchor>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
