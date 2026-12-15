import { ArrowLeft, ArrowRight, CircleCheckBig, ImagePlus, Send, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'

import { Button, ButtonAnchor, ButtonLink } from '../components/Button'
import { Check, Field, FormMessage, Input, Select, Textarea } from '../components/Field'
import { Steps } from '../components/Primitives'
import { WhatsAppIcon } from '../components/icons'
import {
  CITIES_BY_STATE,
  CONTACT_PREFERENCES,
  HOUSE_TYPES,
  LAND_TYPES,
  LISTING_KINDS,
  PROPERTY_TYPES,
  SITE,
  STATES,
  TITLE_DOCUMENTS,
  TITLE_TYPES,
} from '../data'
import { postJson } from '../lib/api'
import { cx } from '../lib/cx'
import { naira, whatsappUrl } from '../lib/format'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import {
  EMPTY_LISTING,
  LISTING_STEPS,
  validateListingStep,
  type FieldErrors,
  type ListingDraft,
} from '../shared/validation'

type PhotoItem = { id: string; name: string; size: number; url: string }

const STEP_COPY = [
  { title: 'Property details', body: 'Tell us what you are listing, its size and your asking price.' },
  { title: 'Location and title', body: 'Where is the property, and which title documents do you have?' },
  { title: 'Photos and description', body: 'Show buyers what makes your property stand out.' },
  { title: 'Your contact details', body: 'Review your listing and tell us how to reach you.' },
] as const

function allowedTypes(kind: string): readonly string[] {
  if (kind === 'sale-land') return LAND_TYPES
  if (kind === 'sale-house' || kind === 'rent') return HOUSE_TYPES
  return PROPERTY_TYPES
}

const isLandType = (type: string) => (LAND_TYPES as readonly string[]).includes(type)

export function ListProperty() {
  useDocumentTitle('List Your Property')
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<ListingDraft>(EMPTY_LISTING)
  const [photos, setPhotos] = useState<PhotoItem[]>([])
  const [errors, setErrors] = useState<FieldErrors>({})
  const [photoError, setPhotoError] = useState('')
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState<{ reference: string; kind: string; type: string; price: string; where: string } | null>(null)
  const formTop = useRef<HTMLDivElement>(null)
  const photosRef = useRef<PhotoItem[]>(photos)
  photosRef.current = photos

  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.url))
    }
  }, [])

  function buildInput() {
    return { ...draft, photos: photos.map(({ name, size }) => ({ name, size })) }
  }

  function clearError(key: string) {
    setErrors((e) => {
      if (!(key in e)) return e
      const next = { ...e }
      delete next[key]
      return next
    })
  }

  function update<K extends keyof ListingDraft>(key: K, value: ListingDraft[K]) {
    setDraft((d) => ({ ...d, [key]: value }))
    clearError(key as string)
  }

  function chooseKind(kind: string) {
    setDraft((d) => {
      const allowed = allowedTypes(kind)
      return { ...d, listingKind: kind, propertyType: allowed.includes(d.propertyType) ? d.propertyType : '' }
    })
    clearError('listingKind')
    clearError('propertyType')
  }

  function scrollToTop() {
    window.requestAnimationFrame(() => formTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  function next() {
    const found = validateListingStep(step, buildInput())
    setErrors(found)
    if (Object.keys(found).length) return
    setFormError('')
    setStep((s) => Math.min(LISTING_STEPS.length - 1, s + 1))
    scrollToTop()
  }

  function back() {
    setErrors({})
    setFormError('')
    setStep((s) => Math.max(0, s - 1))
    scrollToTop()
  }

  function addPhotos(files: FileList | null) {
    setPhotoError('')
    clearError('photos')
    if (!files || !files.length) return
    const nextPhotos = [...photos]
    let warning = ''
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        warning = 'Only image files can be uploaded (JPG, PNG or WebP).'
        continue
      }
      if (file.size > 5 * 1024 * 1024) {
        warning = `${file.name} is larger than 5MB. Choose a smaller photo.`
        continue
      }
      if (nextPhotos.length >= 8) {
        warning = 'You can upload up to 8 photos. Remove one to add another.'
        break
      }
      nextPhotos.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        size: file.size,
        url: URL.createObjectURL(file),
      })
    }
    setPhotos(nextPhotos)
    if (warning) setPhotoError(warning)
  }

  function removePhoto(id: string) {
    const item = photos.find((p) => p.id === id)
    if (item) URL.revokeObjectURL(item.url)
    setPhotos((list) => list.filter((p) => p.id !== id))
    setPhotoError('')
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (step < LISTING_STEPS.length - 1) {
      next()
      return
    }
    setFormError('')
    const input = buildInput()
    const found = validateListingStep(3, input)
    if (Object.keys(found).length) {
      setErrors(found)
      return
    }
    setLoading(true)
    const res = await postJson<{ reference: string }>('/api/listings', input)
    setLoading(false)
    if (!res.ok) {
      const serverErrors = res.fieldErrors ?? {}
      const failing = [0, 1, 2, 3].find((s) => Object.keys(validateListingStep(s, input)).length > 0)
      setErrors(serverErrors)
      setFormError(res.error)
      if (failing !== undefined && failing !== 3) {
        setStep(failing)
        scrollToTop()
      }
      return
    }
    const kind = LISTING_KINDS.find((k) => k.value === draft.listingKind)?.label ?? ''
    setDone({
      reference: res.data.reference,
      kind,
      type: draft.propertyType,
      price: naira(Number(draft.price)),
      where: `${draft.neighborhood}, ${draft.city}, ${draft.state}`,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetAll() {
    photosRef.current.forEach((p) => URL.revokeObjectURL(p.url))
    setPhotos([])
    setDraft(EMPTY_LISTING)
    setErrors({})
    setPhotoError('')
    setFormError('')
    setStep(0)
    setDone(null)
  }

  const allowed = allowedTypes(draft.listingKind)
  const roomsOptional = !draft.propertyType || isLandType(draft.propertyType) || draft.propertyType === 'Commercial'
  const priceNum = Number(draft.price)
  const priceHint =
    draft.price && Number.isFinite(priceNum) && priceNum >= 100_000
      ? `Buyers will see ${naira(priceNum)}${draft.listingKind === 'rent' ? ' per year' : ''}.`
      : draft.listingKind === 'rent'
        ? 'Enter the yearly rent in Naira.'
        : 'Enter the total asking price in Naira.'
  const cities = draft.state ? (CITIES_BY_STATE[draft.state] ?? []) : []
  const isRent = draft.listingKind === 'rent'
  const supportLink = whatsappUrl(SITE.whatsapp, 'Hello Emerald Acres, I need help listing my property.')

  return (
    <div className="bg-canvas">
      {/* Header band */}
      <section className="on-dark relative isolate overflow-hidden bg-gradient-to-br from-brand-2 via-brand to-brand-deep text-white">
        <span aria-hidden className="pointer-events-none absolute -top-28 right-[-60px] size-96 rounded-full bg-gold/20 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
        <div className="container-page relative py-9 md:py-12">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-white/65">
            <Link to="/" className="hover:text-gold-2">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="text-gold-2">List Your Property</span>
          </nav>
          <p className="eyebrow-light mt-5">Landlord & owner portal</p>
          <h1 className="heading-xl mt-3 max-w-3xl text-[clamp(2.1rem,1.4rem+2.2vw,3.2rem)] text-white">
            List your property with {SITE.name}
          </h1>
          <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-white/70">
            Submit your house or land for sale or rent anywhere in Nigeria. Our team reviews every submission and its title documents before it goes live.
          </p>
        </div>
      </section>

      <div className="container-page max-w-4xl py-8 md:py-10">
        {done ? (
          <div className="rounded-[28px] border border-charcoal/8 bg-surface p-6 text-center shadow-card md:p-10">
            <span className="round mb-4 inline-flex size-16 items-center justify-center rounded-full bg-gradient-to-b from-gold-2 to-gold text-charcoal shadow-[var(--shadow-gold)]">
              <CircleCheckBig className="size-8" aria-hidden />
            </span>
            <p className="text-xs font-bold tracking-[0.18em] text-gold-ink uppercase">Submitted for review</p>
            <h2 className="heading-xl mt-2 text-[clamp(1.8rem,1.3rem+1.5vw,2.5rem)] text-charcoal">Thank you. Your listing is with our team.</h2>
            <p className="mx-auto mt-3 max-w-lg text-[15.5px] leading-relaxed text-muted">
              Your reference is{' '}
              <strong className="rounded-md bg-gold-soft px-2 py-0.5 font-bold text-gold-ink tabular">{done.reference}</strong>. Keep it for any follow-up.
            </p>

            <dl className="mx-auto mt-6 grid max-w-xl gap-3 rounded-[18px] border border-line bg-canvas p-4 text-left text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">Listing</dt>
                <dd className="font-semibold text-charcoal">
                  {done.kind} · {done.type}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Asking price</dt>
                <dd className="font-semibold text-charcoal tabular">{done.price}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted">Location</dt>
                <dd className="font-semibold text-charcoal">{done.where}</dd>
              </div>
            </dl>

            <ol className="mx-auto mt-6 flex max-w-xl flex-col gap-2.5 text-left text-[15px] text-ink-2">
              {[
                'Our listings team checks your details and title documents within one working day.',
                'An agent calls or WhatsApps you to confirm the price and request your original photos.',
                'Once approved, your property is published and buyers can contact you directly.',
              ].map((t, i) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="round inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>

            <div className="mt-8 flex flex-wrap justify-center gap-2.5">
              <ButtonLink to="/" variant="primary">
                Back to home
              </ButtonLink>
              <Button variant="outline" onClick={resetAll}>
                List another property
              </Button>
            </div>
          </div>
        ) : (
          <div ref={formTop} className="scroll-mt-32">
            {/* Progress */}
            <div className="rounded-[24px] border border-charcoal/8 bg-surface p-5 shadow-card md:p-6">
              <Steps steps={LISTING_STEPS} current={step} />
              <div className="mt-4 border-t border-line pt-4">
                <p className="text-xs font-bold tracking-wide text-gold-ink uppercase">
                  Step {step + 1} of {LISTING_STEPS.length}
                </p>
                <h2 className="font-display mt-1 text-2xl font-semibold text-charcoal">{STEP_COPY[step].title}</h2>
                <p className="mt-1 text-sm text-muted">{STEP_COPY[step].body}</p>
              </div>
            </div>

            <form onSubmit={submit} noValidate className="mt-5 rounded-[24px] border border-charcoal/8 bg-surface p-5 shadow-card md:p-8">
              {/* Step 1: Property */}
              {step === 0 && (
                <div className="flex flex-col gap-6">
                  <fieldset>
                    <legend className="mb-2 text-[13px] font-semibold text-ink-2">What do you want to do?</legend>
                    <div className="grid gap-2.5 md:grid-cols-3">
                      {LISTING_KINDS.map((k) => {
                        const selected = draft.listingKind === k.value
                        return (
                          <label
                            key={k.value}
                            className={cx(
                              'flex cursor-pointer items-start gap-2.5 rounded-[14px] border-2 p-3.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-2',
                              selected ? 'border-gold bg-gold-soft/60 shadow-[0_10px_22px_-18px_rgb(212_175_55/0.9)]' : 'border-charcoal/10 bg-surface hover:border-gold/50',
                            )}
                          >
                            <input type="radio" name="listing-kind" checked={selected} onChange={() => chooseKind(k.value)} className="mt-0.5 size-4 accent-[var(--color-brand)]" />
                            <span>
                              <span className="block text-sm leading-tight font-bold text-charcoal">{k.label}</span>
                              <span className="mt-0.5 block text-xs leading-snug text-muted">{k.hint}</span>
                            </span>
                          </label>
                        )
                      })}
                    </div>
                    {errors.listingKind && (
                      <p className="mt-1.5 text-sm text-danger" role="alert">
                        {errors.listingKind}
                      </p>
                    )}
                  </fieldset>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Property type" error={errors.propertyType}>
                      {(p) => (
                        <Select {...p} value={draft.propertyType} onChange={(e) => update('propertyType', e.target.value)}>
                          <option value="">Choose property type</option>
                          {PROPERTY_TYPES.filter((t) => allowed.includes(t)).map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </Select>
                      )}
                    </Field>

                    <Field label="Size (sqm)" error={errors.sqm}>
                      {(p) => (
                        <Input
                          {...p}
                          type="number"
                          inputMode="numeric"
                          min={50}
                          step={1}
                          value={draft.sqm}
                          onChange={(e) => update('sqm', e.target.value)}
                          placeholder="e.g. 450"
                        />
                      )}
                    </Field>

                    <Field label="Bedrooms" optional={roomsOptional} error={errors.bedrooms} hint={roomsOptional ? 'Leave blank for land or commercial.' : undefined}>
                      {(p) => (
                        <Input
                          {...p}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={20}
                          step={1}
                          value={draft.bedrooms}
                          onChange={(e) => update('bedrooms', e.target.value)}
                          placeholder="e.g. 4"
                        />
                      )}
                    </Field>

                    <Field label="Bathrooms" optional={roomsOptional} error={errors.bathrooms}>
                      {(p) => (
                        <Input
                          {...p}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={20}
                          step={1}
                          value={draft.bathrooms}
                          onChange={(e) => update('bathrooms', e.target.value)}
                          placeholder="e.g. 4"
                        />
                      )}
                    </Field>
                  </div>

                  <Field label={isRent ? 'Annual rent (₦)' : 'Asking price (₦)'} error={errors.price} hint={priceHint}>
                    {(p) => (
                      <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-bold text-brand" aria-hidden>
                          ₦
                        </span>
                        <Input
                          {...p}
                          type="number"
                          inputMode="numeric"
                          min={100000}
                          step={10000}
                          value={draft.price}
                          onChange={(e) => update('price', e.target.value)}
                          placeholder={isRent ? 'e.g. 4500000' : 'e.g. 85000000'}
                          className="pl-8 tabular"
                        />
                      </div>
                    )}
                  </Field>
                </div>
              )}

              {/* Step 2: Location and title */}
              {step === 1 && (
                <div className="flex flex-col gap-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="State" error={errors.state}>
                      {(p) => (
                        <Select
                          {...p}
                          value={draft.state}
                          onChange={(e) => {
                            update('state', e.target.value)
                            update('city', '')
                          }}
                        >
                          <option value="">Choose state</option>
                          {STATES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </Select>
                      )}
                    </Field>
                    <Field label="City / town" error={errors.city}>
                      {(p) => (
                        <Select {...p} value={draft.city} disabled={!draft.state} onChange={(e) => update('city', e.target.value)}>
                          <option value="">{draft.state ? 'Choose city or town' : 'Select a state first'}</option>
                          {cities.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </Select>
                      )}
                    </Field>
                  </div>

                  <Field label="Neighbourhood, estate or street" error={errors.neighborhood} hint="Buyers see this, not your exact house number.">
                    {(p) => (
                      <Input
                        {...p}
                        value={draft.neighborhood}
                        onChange={(e) => update('neighborhood', e.target.value)}
                        placeholder="e.g. Guzape District, off Geri Road"
                        maxLength={120}
                      />
                    )}
                  </Field>

                  <Field label="Land title status" error={errors.titleType}>
                    {(p) => (
                      <Select {...p} value={draft.titleType} onChange={(e) => update('titleType', e.target.value)}>
                        <option value="">Choose title status</option>
                        {TITLE_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </Select>
                    )}
                  </Field>

                  <fieldset>
                    <legend className="text-[13px] font-semibold text-ink-2">Title documents available</legend>
                    <p className="mt-0.5 text-xs text-muted">Select every document you can show our verification team.</p>
                    <div className="mt-2 grid gap-x-4 sm:grid-cols-2">
                      {TITLE_DOCUMENTS.map((doc) => {
                        const checked = draft.documents.includes(doc)
                        return (
                          <Check
                            key={doc}
                            label={doc}
                            checked={checked}
                            onChange={() =>
                              update('documents', checked ? draft.documents.filter((d) => d !== doc) : [...draft.documents, doc])
                            }
                          />
                        )
                      })}
                    </div>
                    {errors.documents && (
                      <p className="mt-1 text-sm text-danger" role="alert">
                        {errors.documents}
                      </p>
                    )}
                  </fieldset>
                </div>
              )}

              {/* Step 3: Photos and description */}
              {step === 2 && (
                <div className="flex flex-col gap-6">
                  <div>
                    <p className="text-[13px] font-semibold text-ink-2">Property photos</p>
                    <p className="mt-0.5 text-xs text-muted">Add 2 to 8 clear photos. JPG, PNG or WebP, up to 5MB each. The first photo becomes your cover photo.</p>
                    <label
                      htmlFor="listing-photos"
                      className="mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[16px] border-2 border-dashed border-line-strong bg-canvas px-4 py-8 text-center transition-colors hover:border-brand/60 hover:bg-brand-soft/40 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-2"
                    >
                      <span className="round inline-flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                        <ImagePlus className="size-6" aria-hidden />
                      </span>
                      <span className="text-[15px] font-bold text-charcoal">Click to upload photos</span>
                      <span className="text-xs text-muted">You can select several photos at once</span>
                      <input
                        id="listing-photos"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/*"
                        multiple
                        className="sr-only"
                        onChange={(e) => {
                          addPhotos(e.target.files)
                          e.target.value = ''
                        }}
                      />
                    </label>
                    {(photoError || errors.photos) && (
                      <p className="mt-1.5 text-sm text-danger" role="alert">
                        {errors.photos ?? photoError}
                      </p>
                    )}
                    {photos.length > 0 && (
                      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {photos.map((photo, i) => (
                          <li key={photo.id} className="relative overflow-hidden rounded-[14px] border border-line bg-canvas-2">
                            <img src={photo.url} alt={photo.name} className="aspect-[4/3] w-full object-cover" />
                            {i === 0 && (
                              <span className="round absolute bottom-1.5 left-1.5 inline-flex h-6 items-center rounded-full bg-gold px-2 text-[10px] font-bold text-charcoal">
                                Cover photo
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => removePhoto(photo.id)}
                              aria-label={`Remove ${photo.name}`}
                              className="round absolute top-1.5 right-1.5 inline-flex size-8 items-center justify-center rounded-full bg-charcoal/80 text-white backdrop-blur hover:bg-danger"
                            >
                              <Trash2 className="size-4" aria-hidden />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {photos.length > 0 && (
                      <p className="mt-2 text-xs font-semibold text-muted">
                        {photos.length} of 8 photos added
                      </p>
                    )}
                  </div>

                  <Field
                    label="Description"
                    error={errors.description}
                    hint={`${draft.description.length} of 1,200 characters. Minimum 30.`}
                  >
                    {(p) => (
                      <Textarea
                        {...p}
                        value={draft.description}
                        onChange={(e) => update('description', e.target.value)}
                        maxLength={1200}
                        rows={6}
                        placeholder="Describe the property: rooms, condition, features, what makes it special, and any payment terms you can offer."
                      />
                    )}
                  </Field>
                </div>
              )}

              {/* Step 4: Contact and review */}
              {step === 3 && (
                <div className="flex flex-col gap-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Full name" error={errors.ownerName} className="sm:col-span-2">
                      {(p) => (
                        <Input
                          {...p}
                          value={draft.ownerName}
                          onChange={(e) => update('ownerName', e.target.value)}
                          autoComplete="name"
                          placeholder="e.g. Chidi Nwosu"
                        />
                      )}
                    </Field>
                    <Field label="Phone / WhatsApp" error={errors.ownerPhone}>
                      {(p) => (
                        <Input
                          {...p}
                          type="tel"
                          value={draft.ownerPhone}
                          onChange={(e) => update('ownerPhone', e.target.value)}
                          autoComplete="tel"
                          placeholder="0801 234 5678"
                        />
                      )}
                    </Field>
                    <Field label="Email" error={errors.ownerEmail}>
                      {(p) => (
                        <Input
                          {...p}
                          type="email"
                          value={draft.ownerEmail}
                          onChange={(e) => update('ownerEmail', e.target.value)}
                          autoComplete="email"
                          placeholder="you@email.com"
                        />
                      )}
                    </Field>
                    <Field label="Preferred contact method" error={errors.contactPreference}>
                      {(p) => (
                        <Select {...p} value={draft.contactPreference} onChange={(e) => update('contactPreference', e.target.value)}>
                          {CONTACT_PREFERENCES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </Select>
                      )}
                    </Field>
                  </div>

                  {/* Review */}
                                      <div className="rounded-[18px] border border-charcoal/8 bg-canvas p-5">
                      <p className="text-[11px] font-bold tracking-[0.16em] text-gold-ink uppercase">Review your listing</p>
                    <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-xs text-muted">Listing</dt>
                        <dd className="font-semibold text-charcoal">
                          {LISTING_KINDS.find((k) => k.value === draft.listingKind)?.label ?? '—'} · {draft.propertyType || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">{isRent ? 'Annual rent' : 'Asking price'}</dt>
                        <dd className="font-semibold text-charcoal tabular">{draft.price ? naira(Number(draft.price)) : '—'}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">Location</dt>
                        <dd className="font-semibold text-charcoal">
                          {[draft.neighborhood, draft.city, draft.state].filter(Boolean).join(', ') || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">Title</dt>
                        <dd className="font-semibold text-charcoal">{draft.titleType || '—'}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">Documents</dt>
                        <dd className="font-semibold text-charcoal">{draft.documents.length} selected</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">Photos</dt>
                        <dd className="font-semibold text-charcoal">
                          {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div>
                    <Check
                      checked={draft.consent}
                      onChange={(e) => update('consent', e.target.checked)}
                      label="I confirm that I own this property or I am authorised by the owner to list it, and the details I have given are true."
                    />
                    {errors.consent && (
                      <p className="mt-1 text-sm text-danger" role="alert">
                        {errors.consent}
                      </p>
                    )}
                  </div>

                  {formError && <FormMessage tone="error">{formError}</FormMessage>}
                </div>
              )}

              {/* Navigation */}
              <div className={cx('mt-7 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row', step > 0 && 'sm:justify-between')}>
                {step > 0 ? (
                  <Button type="button" variant="outline" onClick={back} icon={<ArrowLeft className="size-4" aria-hidden />}>
                    Back
                  </Button>
                ) : (
                  <span className="hidden sm:block" />
                )}
                {step < LISTING_STEPS.length - 1 ? (
                  <Button type="submit" variant="primary" iconRight={<ArrowRight className="size-4" aria-hidden />} className="sm:min-w-40">
                    Continue
                  </Button>
                ) : (
                  <Button type="submit" variant="gold" loading={loading} icon={<Send className="size-4" aria-hidden />} className="sm:min-w-52">
                    Submit for review
                  </Button>
                )}
              </div>
            </form>

            <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-[20px] border border-charcoal/8 bg-surface px-5 py-4 text-center shadow-card sm:flex-row sm:text-left">
              <p className="text-sm text-ink-2">
                <strong className="text-charcoal">Need help with your submission?</strong> Our listings team is happy to guide you.
              </p>
              <ButtonAnchor href={supportLink} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="sm" icon={<WhatsAppIcon />}>
                Chat on WhatsApp
              </ButtonAnchor>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
