import { RotateCcw } from 'lucide-react'

import { CITIES_BY_STATE, PRICE_STEPS, STATES, TITLE_TYPES } from '../data'
import { cx } from '../lib/cx'
import { shortNaira } from '../lib/format'
import { typeOptionsFor, type FilterKey, type Filters, type ListingsMode } from '../lib/properties'
import { Chip } from './Primitives'
import { Field, Input, Select } from './Field'

type Props = {
  mode: ListingsMode
  filters: Filters
  activeCount: number
  onChange: (key: FilterKey, value: string) => void
  onReset: () => void
  className?: string
}

/** Advanced filter panel for the Buy and Rent pages. Filters live in the URL. */
export function PropertyFilters({ mode, filters, activeCount, onChange, onReset, className }: Props) {
  const cities = filters.state ? (CITIES_BY_STATE[filters.state] ?? []) : []
  const typeOptions = typeOptionsFor(mode, filters.purpose)
  const showBeds = filters.type ? filters.type !== 'Dry Land' && filters.type !== 'Estate Plot' : mode === 'buy' ? filters.purpose !== 'Buy Land' : true

  return (
    <div className={cx('flex flex-col gap-5', className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold text-charcoal">Filters</h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="round inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-brand hover:bg-brand-soft"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Reset all ({activeCount})
          </button>
        )}
      </div>

      {mode === 'buy' && (
        <div>
          <p className="mb-1.5 text-[13px] font-semibold text-ink-2">Purpose</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Purpose">
            {[
              { value: '', label: 'All buy listings' },
              { value: 'Buy House', label: 'Buy House' },
              { value: 'Buy Land', label: 'Buy Land' },
            ].map((o) => (
              <Chip key={o.label} selected={filters.purpose === o.value} onClick={() => onChange('purpose', o.value)} className="h-9 px-3.5 text-[13px]">
                {o.label}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <Field label="Keyword / neighbourhood">
        {(p) => (
          <Input
            {...p}
            type="search"
            value={filters.q}
            onChange={(e) => onChange('q', e.target.value)}
            placeholder="e.g. Lekki, Guzape, dry land"
          />
        )}
      </Field>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <Field label="State">
          {(p) => (
            <Select {...p} value={filters.state} onChange={(e) => onChange('state', e.target.value)}>
              <option value="">All states + FCT</option>
              {STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          )}
        </Field>

        <Field label="City / area">
          {(p) => (
            <Select {...p} value={filters.city} disabled={!filters.state} onChange={(e) => onChange('city', e.target.value)}>
              <option value="">{filters.state ? 'All cities' : 'Select a state first'}</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          )}
        </Field>

        <Field label="Property type">
          {(p) => (
            <Select {...p} value={filters.type} onChange={(e) => onChange('type', e.target.value)}>
              <option value="">Any property type</option>
              {typeOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          )}
        </Field>

        <Field label="Land title status">
          {(p) => (
            <Select {...p} value={filters.title} onChange={(e) => onChange('title', e.target.value)}>
              <option value="">Any title status</option>
              {filters.title === 'Gazette' && <option value="Gazette">Gazette</option>}
              {TITLE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          )}
        </Field>

        {showBeds && (
          <Field label="Bedrooms">
            {(p) => (
              <Select {...p} value={filters.beds} onChange={(e) => onChange('beds', e.target.value)}>
                <option value="">Any bedrooms</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}+ bedrooms
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}
      </div>

      <fieldset>
        <legend className="mb-1.5 text-[13px] font-semibold text-ink-2">Price range (₦{mode === 'rent' ? ' per year' : ''})</legend>
        <div className="grid grid-cols-2 gap-3">
          <Select aria-label="Minimum price" value={filters.min} onChange={(e) => onChange('min', e.target.value)}>
            <option value="">No min</option>
            {PRICE_STEPS.map((n) => (
              <option key={n} value={n}>
                {shortNaira(n)}
              </option>
            ))}
          </Select>
          <Select aria-label="Maximum price" value={filters.max} onChange={(e) => onChange('max', e.target.value)}>
            <option value="">No max</option>
            {PRICE_STEPS.map((n) => (
              <option key={n} value={n}>
                {shortNaira(n)}
              </option>
            ))}
          </Select>
        </div>
      </fieldset>
    </div>
  )
}
