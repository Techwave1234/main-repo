import { CalendarCheck, CircleCheckBig, MapPin, Video } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { INSPECTION_TYPES, TIME_SLOTS, type Property } from '../data'
import { postJson } from '../lib/api'
import { cx } from '../lib/cx'
import { isoDay, longDate } from '../lib/format'
import { validateInspection, type FieldErrors } from '../shared/validation'
import { Button } from './Button'
import { Field, FormMessage, Input, Select, Textarea } from './Field'

type BookingResult = { reference: string; type: string; date: string; time: string }

/** Inspection scheduler shown on every property detail page. */
export function InspectionScheduler({ property }: { property: Property }) {
  const [type, setType] = useState('in-person')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<BookingResult | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    const payload = { property: property.slug, type, date, time, name, phone, email, notes }
    const nextErrors = validateInspection(payload)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setLoading(true)
    const res = await postJson<{ reference: string }>('/api/inspections', payload)
    setLoading(false)
    if (!res.ok) {
      setErrors(res.fieldErrors ?? {})
      setFormError(res.error)
      return
    }
    setResult({ reference: res.data.reference, type, date, time })
  }

  function reset() {
    setResult(null)
    setDate('')
    setTime('')
    setNotes('')
  }

  if (result) {
    const typeLabel = INSPECTION_TYPES.find((t) => t.value === result.type)?.label ?? result.type
    return (
      <div id="book-inspection" className="scroll-mt-28 rounded-[24px] border border-success/25 bg-gradient-to-br from-success-soft to-white p-6 shadow-card" role="status">
        <span className="round mb-3 inline-flex size-11 items-center justify-center rounded-full bg-gradient-to-b from-brand-3 to-brand text-white shadow-[0_10px_20px_-14px_rgb(6_78_59/0.9)]">
          <CircleCheckBig className="size-5" aria-hidden />
        </span>
        <h3 className="font-display text-xl font-semibold text-charcoal">Inspection request sent</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
          {property.agent.name} will call you on <strong>{phone}</strong> to confirm your {typeLabel.toLowerCase()}.
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-3 rounded-[16px] border border-charcoal/8 bg-surface p-4 text-sm shadow-card">
          <div>
            <dt className="text-xs text-muted">Reference</dt>
            <dd className="font-bold text-charcoal tabular">{result.reference}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Inspection type</dt>
            <dd className="font-semibold text-charcoal">{typeLabel}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Date</dt>
            <dd className="font-semibold text-charcoal">{longDate(result.date)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Time slot</dt>
            <dd className="font-semibold text-charcoal">{result.time}</dd>
          </div>
        </dl>
        <button type="button" onClick={reset} className="round mt-4 inline-flex h-10 items-center rounded-full px-3 text-sm font-semibold text-brand hover:bg-brand-soft">
          Book another inspection
        </button>
      </div>
    )
  }

  return (
    <div id="book-inspection" className="scroll-mt-28 rounded-[24px] border border-charcoal/8 bg-surface p-5 shadow-card md:p-6">
      <div className="flex items-start gap-3.5">
        <span className="round inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gradient-to-b from-brand-soft to-white text-brand">
          <CalendarCheck className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-xl leading-tight font-semibold text-charcoal">Book an inspection</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">Free and no obligation. Choose how and when you want to view this property.</p>
        </div>
      </div>

      <form onSubmit={submit} noValidate className="mt-4 flex flex-col gap-4">
        <fieldset>
          <legend className="mb-2 text-[13px] font-semibold text-ink-2">Inspection type</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {INSPECTION_TYPES.map((t) => {
              const selected = type === t.value
              const Icon = t.value === 'video' ? Video : MapPin
              return (
                <label
                  key={t.value}
                  className={cx(
                    'relative flex cursor-pointer items-start gap-2.5 rounded-[14px] border-2 p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-2',
                    selected ? 'border-gold bg-gold-soft/60 shadow-[0_10px_22px_-18px_rgb(212_175_55/0.9)]' : 'border-charcoal/10 bg-surface hover:border-gold/50',
                  )}
                >
                  <input type="radio" name="inspection-type" value={t.value} checked={selected} onChange={() => setType(t.value)} className="sr-only" />
                  <Icon className={cx('mt-0.5 size-4 shrink-0', selected ? 'text-brand' : 'text-muted')} aria-hidden />
                  <span>
                    <span className="block text-sm leading-tight font-bold text-charcoal">{t.label}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-muted">{t.hint}</span>
                  </span>
                </label>
              )
            })}
          </div>
          {errors.type && <p className="mt-1.5 text-sm text-danger" role="alert">{errors.type}</p>}
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Preferred date" error={errors.date}>
            {(p) => <Input {...p} type="date" value={date} min={isoDay(1)} max={isoDay(120)} onChange={(e) => setDate(e.target.value)} />}
          </Field>
          <Field label="Time slot" error={errors.time}>
            {(p) => (
              <Select {...p} value={time} onChange={(e) => setTime(e.target.value)}>
                <option value="">Choose a time</option>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>

        <Field label="Full name" error={errors.name}>
          {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ngozi Adeyemi" autoComplete="name" />}
        </Field>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <Field label="Phone / WhatsApp" error={errors.phone}>
            {(p) => <Input {...p} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0801 234 5678" autoComplete="tel" />}
          </Field>
          <Field label="Email" error={errors.email}>
            {(p) => <Input {...p} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" />}
          </Field>
        </div>

        <Field label="Notes" optional error={errors.notes}>
          {(p) => (
            <Textarea {...p} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} className="min-h-20" placeholder="Anything the agent should know? e.g. preferred route, number of people coming." />
          )}
        </Field>

        {formError && <FormMessage tone="error">{formError}</FormMessage>}

        <Button type="submit" variant="primary" loading={loading} className="w-full">
          Request inspection
        </Button>
        <p className="text-center text-xs leading-relaxed text-muted">We only use your details to arrange this inspection. No payment is needed to book.</p>
      </form>
    </div>
  )
}
