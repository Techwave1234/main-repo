import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Clock,
  Eye,
  EyeOff,
  FileCheck2,
  KeyRound,
  LoaderCircle,
  Lock,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  Wallet,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'

import { Button, ButtonLink } from '../components/Button'
import { Check, Field, FormMessage, Input, Select, Textarea } from '../components/Field'
import { Badge, VerifiedBadge } from '../components/Primitives'
import {
  AGENTS,
  CITIES_BY_STATE,
  LAND_TYPES,
  PHOTOS,
  PROPERTY_TYPES,
  PURPOSES,
  STATES,
  TITLE_TYPES,
  type Property,
} from '../data'
import { isAdminUnlocked, lockAdmin } from '../lib/admin'
import { apiRequest, postJson } from '../lib/api'
import { cx } from '../lib/cx'
import { isoDay, naira, shortNaira } from '../lib/format'
import { useListings } from '../lib/listings'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { NotFound } from './NotFound'

type AdminFilter = 'all' | 'Buy House' | 'Buy Land' | 'Rent' | 'verified' | 'pending' | 'hidden' | 'visible'
type AdminAuth = 'checking' | 'locked' | 'open'
type AdminProperty = Property & { hidden: boolean }
type Notice = { tone: 'success' | 'error'; text: string }

const FILTERS: { value: AdminFilter; label: string }[] = [
  { value: 'all', label: 'All listings' },
  { value: 'Buy House', label: 'Buy House' },
  { value: 'Buy Land', label: 'Buy Land' },
  { value: 'Rent', label: 'Rent' },
  { value: 'verified', label: 'Verified' },
  { value: 'pending', label: 'Pending review' },
  { value: 'hidden', label: 'Hidden' },
  { value: 'visible', label: 'Visible' },
]

const PHOTO_OPTIONS = Object.values(PHOTOS).flatMap((value) =>
  typeof value === 'string' ? [value] : Object.values(value),
)

const actionButton =
  'round inline-flex size-9 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-2 transition-colors hover:border-brand hover:text-brand disabled:pointer-events-none disabled:opacity-45'

function matchesFilter(p: AdminProperty, filter: AdminFilter) {
  if (filter === 'all') return true
  if (filter === 'verified') return p.verified
  if (filter === 'pending') return !p.verified
  if (filter === 'hidden') return p.hidden
  if (filter === 'visible') return !p.hidden
  return p.purpose === filter
}

export function Admin() {
  const [unlocked] = useState(() => isAdminUnlocked())
  const [auth, setAuth] = useState<AdminAuth>('checking')

  useEffect(() => {
    if (!unlocked) return
    let active = true
    fetch('/api/admin/session', { credentials: 'same-origin', cache: 'no-store' })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as { authenticated?: boolean }
        if (active) setAuth(data.authenticated ? 'open' : 'locked')
      })
      .catch(() => {
        if (active) setAuth('locked')
      })
    return () => {
      active = false
    }
  }, [unlocked])

  async function handleLogout(): Promise<{ ok: boolean; error?: string }> {
    const result = await postJson('/api/admin/logout', {})
    if (!result.ok) return { ok: false, error: result.error }
    lockAdmin()
    setAuth('locked')
    return { ok: true }
  }

  if (!unlocked) return <NotFound />
  if (auth === 'checking') return <AdminChecking />
  if (auth === 'locked') return <AdminLogin onSuccess={() => setAuth('open')} />
  return <AdminConsole onLogout={handleLogout} />
}

function AdminChecking() {
  return (
    <section className="container-page flex flex-col items-center justify-center py-24 text-center">
      <LoaderCircle className="size-7 animate-spin text-brand" aria-hidden />
      <p className="mt-3 text-sm font-semibold text-ink-2">Checking admin access…</p>
    </section>
  )
}

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  useDocumentTitle('Admin Sign In')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!password) {
      setError('Enter your admin password.')
      return
    }
    setBusy(true)
    setError('')
    const result = await postJson<{ ok: boolean; expiresAt: number }>('/api/admin/login', { password })
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    onSuccess()
  }

  return (
    <div className="bg-canvas">
      <section className="on-dark relative isolate overflow-hidden bg-gradient-to-br from-brand-ink via-brand-deep to-brand text-white">
        <span aria-hidden className="pointer-events-none absolute -top-28 right-[-60px] size-96 rounded-full bg-gold/20 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
        <div className="container-page relative py-8 md:py-10">
          <p className="eyebrow-light">Private admin</p>
          <h1 className="heading-xl mt-3 text-[clamp(2rem,1.4rem+2vw,3rem)] text-white">Admin sign in</h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-white/70">
            This area is for Emerald Acres administrators only.
          </p>
        </div>
      </section>

      <div className="container-page flex justify-center py-10 md:py-14">
        <div className="w-full max-w-md rounded-[26px] border border-charcoal/8 bg-surface p-6 shadow-card md:p-8">
          <span className="round inline-flex size-12 items-center justify-center rounded-full border border-gold/40 bg-gold-soft text-gold-ink">
            <KeyRound className="size-5" aria-hidden />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-charcoal">Enter your password</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            The server checks your password before it shows any admin data.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
            {error && <FormMessage tone="error">{error}</FormMessage>}
            <Field label="Admin password">
              {(props) => (
                <div className="relative">
                  <Input
                    {...props}
                    type={show ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    autoFocus
                    placeholder="Enter password"
                    className="pr-12"
                    disabled={busy}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((v) => !v)}
                    aria-label={show ? 'Hide password' : 'Show password'}
                    className="round absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-canvas-2 hover:text-charcoal"
                  >
                    {show ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                  </button>
                </div>
              )}
            </Field>
            <Button type="submit" variant="primary" size="md" loading={busy} className="w-full">
              Unlock admin
            </Button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-sm">
            <Link to="/" className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline">
              <ArrowLeft className="size-4" aria-hidden />
              Back to website
            </Link>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted">
              <Lock className="size-3.5" aria-hidden />
              Password protected
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

type ListingFormState = {
  title: string
  purpose: string
  type: string
  state: string
  city: string
  neighborhood: string
  price: string
  beds: string
  baths: string
  sqm: string
  titleType: string
  verified: boolean
  featured: boolean
  images: string
  summary: string
  description: string
  features: string
  highlights: string
  mapLat: string
  mapLng: string
  agentKey: string
  listed: string
}

function emptyForm(): ListingFormState {
  return {
    title: '',
    purpose: 'Buy House',
    type: 'Duplex',
    state: 'FCT Abuja',
    city: 'Abuja',
    neighborhood: '',
    price: '',
    beds: '3',
    baths: '3',
    sqm: '',
    titleType: 'C of O',
    verified: false,
    featured: false,
    images: PHOTOS.duplex1,
    summary: '',
    description: '',
    features: '',
    highlights: '',
    mapLat: '9.0765',
    mapLng: '7.4898',
    agentKey: 'adaeze',
    listed: isoDay(0),
  }
}

function formFromProperty(p: AdminProperty): ListingFormState {
  const agentKey =
    Object.entries(AGENTS).find(([, a]) => a.name === p.agent.name && a.phone === p.agent.phone)?.[0] ?? 'adaeze'
  return {
    title: p.title,
    purpose: p.purpose,
    type: p.type,
    state: p.state,
    city: p.city,
    neighborhood: p.neighborhood,
    price: String(p.price),
    beds: String(p.beds),
    baths: String(p.baths),
    sqm: String(p.sqm),
    titleType: p.titleType,
    verified: p.verified,
    featured: Boolean(p.featured),
    images: p.images.join('\n'),
    summary: p.summary,
    description: p.description.join('\n'),
    features: p.features.join('\n'),
    highlights: p.highlights.join('\n'),
    mapLat: String(p.map.lat),
    mapLng: String(p.map.lng),
    agentKey,
    listed: p.listed,
  }
}

function typeOptionsForPurpose(purpose: string): string[] {
  if (purpose === 'Buy Land') return [...LAND_TYPES]
  return PROPERTY_TYPES.filter((t) => !LAND_TYPES.includes(t))
}

function ListingFormModal({
  editing,
  onClose,
  onSaved,
}: {
  editing: AdminProperty | 'new'
  onClose: () => void
  onSaved: (property: AdminProperty, created: boolean) => void
}) {
  const isNew = editing === 'new'
  const [form, setForm] = useState<ListingFormState>(() => (isNew ? emptyForm() : formFromProperty(editing)))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [photoPick, setPhotoPick] = useState('')

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [busy, onClose])

  const isLand = LAND_TYPES.includes(form.type as (typeof LAND_TYPES)[number])
  const cities = CITIES_BY_STATE[form.state] ?? []
  const typeOptions = typeOptionsForPurpose(form.purpose)

  function update<K extends keyof ListingFormState>(key: K, value: ListingFormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function handlePurposeChange(value: string) {
    setForm((f) => {
      const options = typeOptionsForPurpose(value)
      const nextType = options.includes(f.type) ? f.type : (options[0] ?? 'Duplex')
      const land = LAND_TYPES.includes(nextType as (typeof LAND_TYPES)[number])
      return {
        ...f,
        purpose: value,
        type: nextType,
        beds: land ? '0' : f.beds === '0' ? '3' : f.beds,
        baths: land ? '0' : f.baths === '0' ? '3' : f.baths,
      }
    })
  }

  function handleTypeChange(value: string) {
    const land = LAND_TYPES.includes(value as (typeof LAND_TYPES)[number])
    setForm((f) => ({
      ...f,
      type: value,
      beds: land ? '0' : f.beds === '0' ? '3' : f.beds,
      baths: land ? '0' : f.baths === '0' ? '3' : f.baths,
    }))
  }

  function handleStateChange(value: string) {
    const nextCities = CITIES_BY_STATE[value] ?? []
    setForm((f) => ({ ...f, state: value, city: nextCities[0] ?? '' }))
  }

  function addExistingPhoto(src: string) {
    setPhotoPick(src)
    if (!src) return
    setForm((f) => {
      const current = f.images
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
      if (current.includes(src) || current.length >= 8) return f
      return { ...f, images: [...current, src].join('\n') }
    })
    setPhotoPick('')
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setFormError('')
    setErrors({})
    const payload = { ...form, price: form.price.replace(/,/g, '') }
    const result =
      editing === 'new'
        ? await apiRequest<{ property: AdminProperty }>('POST', '/api/admin/properties', payload)
        : await apiRequest<{ property: AdminProperty }>(
            'PUT',
            `/api/admin/properties/${encodeURIComponent(editing.slug)}`,
            payload,
          )
    setBusy(false)
    if (!result.ok) {
      setFormError(result.error)
      if (result.fieldErrors) setErrors(result.fieldErrors)
      return
    }
    onSaved(result.data.property, editing === 'new')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-brand-ink/70 p-3 backdrop-blur-[3px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="listing-form-title"
    >
      <button
        type="button"
        aria-label="Close form"
        className="absolute inset-0 cursor-default"
        onClick={() => !busy && onClose()}
      />
      <div className="relative my-1 flex max-h-[calc(100svh-0.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-[26px] border border-charcoal/10 bg-surface shadow-float sm:my-2 sm:max-h-[calc(100svh-1rem)]">
        <div className="on-dark flex shrink-0 items-center justify-between gap-3 bg-gradient-to-r from-brand-2 to-brand-deep px-5 py-4 text-white md:px-7">
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.18em] text-gold-2 uppercase">
              {isNew ? 'New listing' : 'Edit listing'}
            </p>
            <h2 id="listing-form-title" className="font-display text-2xl font-semibold text-white">
              {isNew ? 'Add a listing' : 'Edit listing'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => !busy && onClose()}
            aria-label="Close form"
            className="round inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:bg-gold hover:text-charcoal"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 overflow-y-auto p-5 md:p-7" noValidate>
          {formError && <FormMessage tone="error">{formError}</FormMessage>}

          <fieldset className="flex flex-col gap-4">
            <legend className="mb-1 text-[11px] font-bold tracking-[0.16em] text-muted uppercase">Basics</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Listing title" error={errors.title} className="sm:col-span-2">
                {(props) => (
                  <Input
                    {...props}
                    value={form.title}
                    onChange={(e) => update('title', e.target.value)}
                    placeholder="e.g. 4-Bedroom Duplex in Lekki"
                  />
                )}
              </Field>
              <Field label="Purpose" error={errors.purpose}>
                {(props) => (
                  <Select {...props} value={form.purpose} onChange={(e) => handlePurposeChange(e.target.value)}>
                    {PURPOSES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Property type" error={errors.type}>
                {(props) => (
                  <Select {...props} value={form.type} onChange={(e) => handleTypeChange(e.target.value)}>
                    {typeOptions.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="State" error={errors.state}>
                {(props) => (
                  <Select {...props} value={form.state} onChange={(e) => handleStateChange(e.target.value)}>
                    {STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="City or town" error={errors.city}>
                {(props) => (
                  <Select {...props} value={form.city} onChange={(e) => update('city', e.target.value)}>
                    {cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Neighbourhood or street" error={errors.neighborhood}>
                {(props) => (
                  <Input
                    {...props}
                    value={form.neighborhood}
                    onChange={(e) => update('neighborhood', e.target.value)}
                    placeholder="e.g. Lekki Phase 1"
                  />
                )}
              </Field>
              <Field label="Asking price (₦)" error={errors.price}>
                {(props) => (
                  <Input
                    {...props}
                    type="number"
                    min={100000}
                    step={100000}
                    value={form.price}
                    onChange={(e) => update('price', e.target.value)}
                    placeholder="e.g. 150000000"
                  />
                )}
              </Field>
              <Field label="Title document" error={errors.titleType}>
                {(props) => (
                  <Select {...props} value={form.titleType} onChange={(e) => update('titleType', e.target.value)}>
                    {TITLE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Listing date" error={errors.listed}>
                {(props) => (
                  <Input
                    {...props}
                    type="date"
                    value={form.listed}
                    onChange={(e) => update('listed', e.target.value)}
                  />
                )}
              </Field>
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
            <legend className="mb-1 text-[11px] font-bold tracking-[0.16em] text-muted uppercase">Property specs</legend>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Bedrooms" error={errors.beds}>
                {(props) => (
                  <Input
                    {...props}
                    type="number"
                    min={0}
                    max={20}
                    value={form.beds}
                    disabled={isLand}
                    onChange={(e) => update('beds', e.target.value)}
                  />
                )}
              </Field>
              <Field label="Bathrooms" error={errors.baths}>
                {(props) => (
                  <Input
                    {...props}
                    type="number"
                    min={0}
                    max={20}
                    value={form.baths}
                    disabled={isLand}
                    onChange={(e) => update('baths', e.target.value)}
                  />
                )}
              </Field>
              <Field label="Land size (sqm)" error={errors.sqm}>
                {(props) => (
                  <Input
                    {...props}
                    type="number"
                    min={50}
                    step={1}
                    value={form.sqm}
                    onChange={(e) => update('sqm', e.target.value)}
                    placeholder="e.g. 500"
                  />
                )}
              </Field>
            </div>
            <div className="grid gap-1 sm:grid-cols-2">
              <Check
                label="Verified title"
                hint="Shows the gold Verified Title badge."
                checked={form.verified}
                onChange={(e) => update('verified', e.target.checked)}
              />
              <Check
                label="Featured on homepage"
                hint="Shows in the homepage featured row."
                checked={form.featured}
                onChange={(e) => update('featured', e.target.checked)}
              />
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
            <legend className="mb-1 text-[11px] font-bold tracking-[0.16em] text-muted uppercase">Description</legend>
            <Field label="Short summary" error={errors.summary}>
              {(props) => (
                <Textarea
                  {...props}
                  rows={2}
                  className="min-h-20"
                  value={form.summary}
                  onChange={(e) => update('summary', e.target.value)}
                  placeholder="One or two sentences shown on cards and at the top of the listing."
                />
              )}
            </Field>
            <Field label="Full description" hint="One paragraph per line." error={errors.description}>
              {(props) => (
                <Textarea
                  {...props}
                  rows={4}
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  placeholder="Describe the property, its rooms, finish and extras."
                />
              )}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Property features" hint="One feature per line." error={errors.features}>
                {(props) => (
                  <Textarea
                    {...props}
                    rows={4}
                    value={form.features}
                    onChange={(e) => update('features', e.target.value)}
                    placeholder={'Fitted kitchen\nBorehole\n24-hour security'}
                  />
                )}
              </Field>
              <Field label="Neighbourhood highlights" hint="One highlight per line." error={errors.highlights}>
                {(props) => (
                  <Textarea
                    {...props}
                    rows={4}
                    value={form.highlights}
                    onChange={(e) => update('highlights', e.target.value)}
                    placeholder={'Close to schools\nQuiet street\n10 minutes to the mall'}
                  />
                )}
              </Field>
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
            <legend className="mb-1 text-[11px] font-bold tracking-[0.16em] text-muted uppercase">Photos and location</legend>
            <Field
              label="Photo paths or links"
              hint="One per line, up to 8. Use /images/... for local photos or a full https:// link."
              error={errors.images}
            >
              {(props) => (
                <Textarea
                  {...props}
                  rows={4}
                  value={form.images}
                  onChange={(e) => update('images', e.target.value)}
                  placeholder="/images/prop-duplex-1.jpg"
                />
              )}
            </Field>
            <Field label="Add an existing site photo" optional>
              {(props) => (
                <Select {...props} value={photoPick} onChange={(e) => addExistingPhoto(e.target.value)}>
                  <option value="">Choose a photo to add…</option>
                  {PHOTO_OPTIONS.map((src) => (
                    <option key={src} value={src}>
                      {src.replace('/images/', '')}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Map latitude" error={errors.mapLat}>
                {(props) => (
                  <Input
                    {...props}
                    type="number"
                    step="any"
                    value={form.mapLat}
                    onChange={(e) => update('mapLat', e.target.value)}
                  />
                )}
              </Field>
              <Field label="Map longitude" error={errors.mapLng}>
                {(props) => (
                  <Input
                    {...props}
                    type="number"
                    step="any"
                    value={form.mapLng}
                    onChange={(e) => update('mapLng', e.target.value)}
                  />
                )}
              </Field>
              <Field label="Agent" error={errors.agentKey} className="sm:col-span-2">
                {(props) => (
                  <Select {...props} value={form.agentKey} onChange={(e) => update('agentKey', e.target.value)}>
                    {Object.entries(AGENTS).map(([key, agent]) => (
                      <option key={key} value={key}>
                        {agent.name} — {agent.role}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
          </fieldset>

          <div className="flex flex-wrap justify-end gap-2.5 border-t border-line pt-5">
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={busy}>
              {isNew ? 'Add listing' : 'Save changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AdminConsole({ onLogout }: { onLogout: () => Promise<{ ok: boolean; error?: string }> }) {
  useDocumentTitle('Admin Console')
  const navigate = useNavigate()
  const { refresh: refreshPublic } = useListings()
  const [properties, setProperties] = useState<AdminProperty[]>([])
  const [listLoading, setListLoading] = useState(true)
  const [listError, setListError] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<AdminFilter>('all')
  const [locking, setLocking] = useState(false)
  const [editing, setEditing] = useState<AdminProperty | 'new' | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [busySlug, setBusySlug] = useState<string | null>(null)

  const loadProperties = useCallback(async () => {
    setListLoading(true)
    setListError('')
    const result = await apiRequest<{ properties: AdminProperty[] }>('GET', '/api/admin/properties')
    if (result.ok) setProperties(result.data.properties)
    else setListError(result.error)
    setListLoading(false)
  }, [])

  useEffect(() => {
    void loadProperties()
  }, [loadProperties])

  const stats = useMemo(() => {
    const verified = properties.filter((p) => p.verified).length
    const sale = properties.filter((p) => p.purpose !== 'Rent')
    const rent = properties.filter((p) => p.purpose === 'Rent')
    const hidden = properties.filter((p) => p.hidden).length
    return {
      total: properties.length,
      verified,
      pending: properties.length - verified,
      saleCount: sale.length,
      rentCount: rent.length,
      hidden,
      saleValue: sale.reduce((sum, p) => sum + p.price, 0),
      rentValue: rent.reduce((sum, p) => sum + p.price, 0),
    }
  }, [properties])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return properties.filter((p) => {
      if (!matchesFilter(p, filter)) return false
      if (!q) return true
      return [p.title, p.slug, p.neighborhood, p.city, p.state, p.titleType, p.type, p.agent.name, p.purpose]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [properties, query, filter])

  async function handleLock() {
    setLocking(true)
    setNotice(null)
    const result = await onLogout()
    if (result.ok) {
      navigate('/')
      return
    }
    setLocking(false)
    setNotice({ tone: 'error', text: result.error ?? 'Could not sign out. Try again.' })
  }

  function handleSaved(property: AdminProperty, created: boolean) {
    setEditing(null)
    setProperties((list) =>
      created ? [...list, property] : list.map((item) => (item.slug === property.slug ? property : item)),
    )
    setNotice({
      tone: 'success',
      text: created ? `Listing added: ${property.title}` : `Listing updated: ${property.title}`,
    })
    void refreshPublic()
  }

  async function toggleHidden(p: AdminProperty) {
    setBusySlug(p.slug)
    setNotice(null)
    const result = await apiRequest<{ property: AdminProperty }>(
      'PATCH',
      `/api/admin/properties/${encodeURIComponent(p.slug)}/visibility`,
      { hidden: !p.hidden },
    )
    setBusySlug(null)
    if (!result.ok) {
      setNotice({ tone: 'error', text: result.error })
      return
    }
    const updated = result.data.property
    setProperties((list) => list.map((item) => (item.slug === updated.slug ? updated : item)))
    setNotice({
      tone: 'success',
      text: updated.hidden ? `Hidden from the public site: ${updated.title}` : `Visible again: ${updated.title}`,
    })
    void refreshPublic()
  }

  async function removeListing(p: AdminProperty) {
    if (!window.confirm(`Delete "${p.title}"? This cannot be undone.`)) return
    setBusySlug(p.slug)
    setNotice(null)
    const result = await apiRequest<{ ok: boolean }>('DELETE', `/api/admin/properties/${encodeURIComponent(p.slug)}`)
    setBusySlug(null)
    if (!result.ok) {
      setNotice({ tone: 'error', text: result.error })
      return
    }
    setProperties((list) => list.filter((item) => item.slug !== p.slug))
    setNotice({ tone: 'success', text: `Listing deleted: ${p.title}` })
    void refreshPublic()
  }

  return (
    <div className="bg-canvas">
      <section className="on-dark relative isolate overflow-hidden bg-gradient-to-br from-brand-ink via-brand-deep to-brand text-white">
        <span aria-hidden className="pointer-events-none absolute -top-28 right-[-60px] size-96 rounded-full bg-gold/20 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
        <div className="container-page relative py-8 md:py-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow-light">Private admin</p>
              <h1 className="heading-xl mt-3 text-[clamp(2rem,1.4rem+2vw,3rem)] text-white">Admin Console</h1>
              <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-white/70">
                Add, edit, hide and delete listings. Changes go live on the public site as soon as you save.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button
                onClick={() => setEditing('new')}
                variant="gold"
                size="sm"
                icon={<Plus className="size-4" aria-hidden />}
              >
                Add listing
              </Button>
              <ButtonLink to="/" variant="white" size="sm" icon={<ArrowLeft className="size-4" aria-hidden />}>
                View website
              </ButtonLink>
              <Button
                onClick={handleLock}
                variant="white"
                size="sm"
                loading={locking}
                icon={<Lock className="size-4" aria-hidden />}
              >
                Sign out
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-8">
        <section aria-label="Listing summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={<Building2 className="size-5" aria-hidden />}
            label="Total listings"
            value={String(stats.total)}
            note={`${stats.saleCount} for sale · ${stats.rentCount} for rent · ${stats.hidden} hidden`}
          />
          <StatCard
            icon={<BadgeCheck className="size-5" aria-hidden />}
            label="Verified titles"
            value={String(stats.verified)}
            note={`${stats.pending} pending review`}
          />
          <StatCard
            icon={<Wallet className="size-5" aria-hidden />}
            label="Sale inventory value"
            value={shortNaira(stats.saleValue)}
            note={`Across ${stats.saleCount} sale listings`}
          />
          <StatCard
            icon={<FileCheck2 className="size-5" aria-hidden />}
            label="Annual rent roll"
            value={shortNaira(stats.rentValue)}
            note={`Across ${stats.rentCount} rental listings`}
          />
        </section>

        {notice && (
          <div className="mt-6">
            <FormMessage tone={notice.tone}>{notice.text}</FormMessage>
          </div>
        )}

        <section
          className="mt-8 overflow-hidden rounded-[24px] border border-charcoal/8 bg-surface shadow-card"
          aria-labelledby="admin-listings-title"
        >
          <div className="flex flex-col gap-4 border-b border-line p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 id="admin-listings-title" className="section-title text-xl md:text-2xl">
                All listings
              </h2>
              <p className="mt-1.5 text-sm text-muted">Search by title, location, title document, type or agent.</p>
            </div>
            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search listings..."
                aria-label="Search listings"
                className="h-11 w-full rounded-full border border-line-strong bg-canvas pr-4 pl-10 text-sm text-charcoal placeholder:text-muted focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-line px-5 py-4">
            {FILTERS.map((f) => {
              const count = properties.filter((p) => matchesFilter(p, f.value)).length
              const active = filter === f.value
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  aria-pressed={active}
                  className={cx(
                    'round inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors',
                    active
                      ? 'bg-gradient-to-b from-brand-2 to-brand text-white shadow-[0_10px_20px_-14px_rgb(6_78_59/0.9)]'
                      : 'border border-charcoal/8 bg-canvas text-ink-2 hover:border-gold/50 hover:bg-gold-soft/50 hover:text-charcoal',
                  )}
                >
                  {f.label}
                  <span className={cx('text-[11px] font-bold tabular', active ? 'text-gold-2' : 'text-muted')}>{count}</span>
                </button>
              )
            })}
          </div>

          {listError ? (
            <div className="p-6">
              <FormMessage tone="error">{listError}</FormMessage>
              <div className="mt-4">
                <Button onClick={() => void loadProperties()} variant="outline" size="sm">
                  Try again
                </Button>
              </div>
            </div>
          ) : listLoading ? (
            <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-muted">
              <LoaderCircle className="size-5 animate-spin text-brand" aria-hidden />
              Loading listings…
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1180px] text-left text-sm">
                  <thead className="bg-canvas text-[10.5px] tracking-[0.12em] text-muted uppercase">
                    <tr>
                      <th scope="col" className="px-5 py-3 font-bold">
                        Property
                      </th>
                      <th scope="col" className="px-4 py-3 font-bold">
                        Purpose
                      </th>
                      <th scope="col" className="px-4 py-3 font-bold">
                        Price
                      </th>
                      <th scope="col" className="px-4 py-3 font-bold">
                        Title
                      </th>
                      <th scope="col" className="px-4 py-3 font-bold">
                        Status
                      </th>
                      <th scope="col" className="px-4 py-3 font-bold">
                        Visibility
                      </th>
                      <th scope="col" className="px-4 py-3 font-bold">
                        Agent
                      </th>
                      <th scope="col" className="px-5 py-3 text-right font-bold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filtered.map((p) => (
                      <tr
                        key={p.slug}
                        className={cx('align-middle transition-colors hover:bg-canvas/70', p.hidden && 'bg-canvas/70')}
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.images[0]}
                              alt=""
                              loading="lazy"
                              className="size-12 shrink-0 rounded-[12px] border border-charcoal/8 object-cover"
                            />
                            <div className="min-w-0">
                              <Link
                                to={`/property/${p.slug}`}
                                className="block max-w-[280px] truncate font-bold text-charcoal hover:text-brand"
                              >
                                {p.title}
                              </Link>
                              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                                <MapPin className="size-3.5 shrink-0 text-gold-ink" aria-hidden />
                                {p.neighborhood}, {p.city}, {p.state}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge tone={p.purpose === 'Rent' ? 'charcoal' : 'brand'}>{p.purpose}</Badge>
                        </td>
                        <td className="px-4 py-3.5 font-bold whitespace-nowrap text-charcoal tabular">
                          {naira(p.price)}
                          {p.purpose === 'Rent' && <span className="text-xs font-medium text-muted">/yr</span>}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-ink-2">{p.titleType}</td>
                        <td className="px-4 py-3.5">
                          {p.verified ? (
                            <VerifiedBadge compact />
                          ) : (
                            <Badge tone="neutral">
                              <Clock className="size-3.5" aria-hidden />
                              Pending
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          {p.hidden ? (
                            <Badge tone="danger">
                              <EyeOff className="size-3.5" aria-hidden />
                              Hidden
                            </Badge>
                          ) : (
                            <Badge tone="success">
                              <Eye className="size-3.5" aria-hidden />
                              Visible
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-charcoal">{p.agent.name}</p>
                          <p className="text-xs text-muted">{p.agent.role}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link to={`/property/${p.slug}`} aria-label={`View ${p.title}`} title="View" className={actionButton}>
                              <Eye className="size-4" aria-hidden />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setEditing(p)}
                              aria-label={`Edit ${p.title}`}
                              title="Edit"
                              className={actionButton}
                            >
                              <Pencil className="size-4" aria-hidden />
                            </button>
                            <button
                              type="button"
                              onClick={() => void toggleHidden(p)}
                              disabled={busySlug === p.slug}
                              aria-label={p.hidden ? `Show ${p.title}` : `Hide ${p.title}`}
                              title={p.hidden ? 'Show on public site' : 'Hide from public site'}
                              className={actionButton}
                            >
                              {busySlug === p.slug ? (
                                <LoaderCircle className="size-4 animate-spin" aria-hidden />
                              ) : p.hidden ? (
                                <Eye className="size-4" aria-hidden />
                              ) : (
                                <EyeOff className="size-4" aria-hidden />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => void removeListing(p)}
                              disabled={busySlug === p.slug}
                              aria-label={`Delete ${p.title}`}
                              title="Delete"
                              className={cx(actionButton, 'hover:border-danger hover:text-danger')}
                            >
                              <Trash2 className="size-4" aria-hidden />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filtered.length === 0 && (
                <p className="px-5 py-12 text-center text-sm text-muted">No listings match this search or filter.</p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3 text-xs text-muted">
                <span>
                  Showing {filtered.length} of {properties.length} listings
                </span>
                <span>Signed in as admin. Changes save to the public site.</span>
              </div>
            </>
          )}
        </section>
      </div>

      {editing && (
        <ListingFormModal
          editing={editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}

function StatCard({ icon, label, value, note }: { icon: ReactNode; label: string; value: string; note: string }) {
  return (
    <div className="rounded-[22px] border border-charcoal/8 bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-bold tracking-[0.14em] text-muted uppercase">{label}</p>
        <span className="round inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold-soft/70 text-gold-ink">
          {icon}
        </span>
      </div>
      <p className="mt-3 font-display text-[32px] leading-none font-semibold tracking-[-0.02em] text-charcoal tabular">{value}</p>
      <p className="mt-2 text-xs text-muted">{note}</p>
    </div>
  )
}
