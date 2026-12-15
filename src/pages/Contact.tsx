import { Check, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'

import { Button, ButtonAnchor } from '../components/Button'
import { Field, FormMessage, Input, Select, Textarea } from '../components/Field'
import { WhatsAppIcon } from '../components/icons'
import { CONTACT_SUBJECTS, OFFICES, SITE } from '../data'
import { postJson } from '../lib/api'
import { telHref, whatsappUrl } from '../lib/format'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { validateContact, type FieldErrors } from '../shared/validation'

export function Contact() {
  useDocumentTitle('Contact Us')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const [reference, setReference] = useState('')

  const supportUrl = whatsappUrl(SITE.whatsapp, `Hello ${SITE.name}, I have a question about a property.`)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    const payload = { name, email, phone, subject, message }
    const found = validateContact(payload)
    setErrors(found)
    if (Object.keys(found).length) return
    setLoading(true)
    const res = await postJson<{ reference: string }>('/api/contact', payload)
    setLoading(false)
    if (!res.ok) {
      setErrors(res.fieldErrors ?? {})
      setFormError(res.error)
      return
    }
    setReference(res.data.reference)
  }

  function clearError(key: string) {
    setErrors((prev) => {
      if (!(key in prev)) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  function resetForm() {
    setReference('')
    setSubject('')
    setMessage('')
  }

  return (
    <div className="bg-canvas">
      {/* Header band */}
      <section className="on-dark relative isolate overflow-hidden bg-gradient-to-br from-brand-2 via-brand to-brand-deep text-white">
        <span aria-hidden className="pointer-events-none absolute -top-28 right-[-60px] size-96 rounded-full bg-gold/20 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
        <div className="container-page relative py-10 md:py-12">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-white/65">
            <Link to="/" className="hover:text-gold-2">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="text-gold-2">Contact</span>
          </nav>
          <p className="eyebrow-light mt-5">We reply fast</p>
          <h1 className="heading-xl mt-3 text-[clamp(2.2rem,1.4rem+2.4vw,3.3rem)] text-white">Talk to our team</h1>
          <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-white/75">
            Questions about a listing, an inspection or listing your own property? Call or WhatsApp us, send a message below, or visit any of our offices.
          </p>
        </div>
      </section>

      <div className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_1.1fr]">
        {/* Contact details */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <ButtonAnchor
              href={supportUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="whatsapp"
              icon={<WhatsAppIcon />}
              className="flex-1"
            >
              Chat on WhatsApp
            </ButtonAnchor>
            <ButtonAnchor href={telHref(SITE.phone)} variant="call" icon={<Phone className="size-4" aria-hidden />} className="flex-1">
              Call {SITE.phone}
            </ButtonAnchor>
          </div>

          <ul className="flex flex-col gap-4">
            {OFFICES.map((o, i) => (
              <li key={o.city} className="rounded-[24px] border border-charcoal/8 bg-surface p-5 shadow-card transition-[box-shadow,transform,border-color] duration-[var(--duration-base)] hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-float">
                <div className="flex items-start gap-3.5">
                  <span className="round inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gradient-to-b from-brand-soft to-white text-brand">
                    <MapPin className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[16px] font-bold text-charcoal">
                      {o.city}
                      {i === 0 && <span className="ml-2 rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-bold tracking-wide text-gold-ink uppercase">Head office</span>}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{o.address}</p>
                    <a href={telHref(o.phone)} className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline">
                      <Phone className="size-3.5" aria-hidden />
                      {o.phone}
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="rounded-[24px] border border-charcoal/8 bg-surface p-5 shadow-card">
            <h2 className="text-[16px] font-bold text-charcoal">Email and opening hours</h2>
            <ul className="mt-3 flex flex-col gap-2.5 text-sm text-ink-2">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand-2" aria-hidden />
                <a href={`mailto:${SITE.email}`} className="break-all hover:text-brand hover:underline">
                  {SITE.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-brand-2" aria-hidden />
                <span>{SITE.hours}</span>
              </li>
            </ul>
            <p className="mt-3 rounded-[12px] bg-canvas px-3.5 py-2.5 text-xs leading-relaxed text-muted">
              All inspection requests and messages are reviewed by our team. For urgent help with a listing, WhatsApp is the fastest option.
            </p>
          </div>
        </div>

        {/* Contact form */}
        <div className="rounded-[28px] border border-charcoal/8 bg-surface p-5 shadow-card md:p-8">
          {reference ? (
            <div className="flex flex-col items-center py-8 text-center" role="status">
              <span className="round mb-4 inline-flex size-16 items-center justify-center rounded-full bg-gradient-to-b from-gold-2 to-gold text-charcoal shadow-[var(--shadow-gold)]">
                <Check className="size-8" strokeWidth={2.5} aria-hidden />
              </span>
              <p className="text-xs font-bold tracking-[0.18em] text-gold-ink uppercase">Message sent</p>
              <h2 className="heading-xl mt-2 text-3xl text-charcoal">Thank you, {name.split(' ')[0] || 'friend'}.</h2>
              <p className="mt-3 max-w-md text-[15.5px] leading-relaxed text-muted">
                Our team has your message and will reply within one working day. Your reference is{' '}
                <strong className="rounded-md bg-gold-soft px-2 py-0.5 font-bold text-gold-ink tabular">{reference}</strong>.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-2.5">
                <Button variant="primary" onClick={resetForm}>
                  Send another message
                </Button>
                <Link to="/buy" className="round inline-flex h-11 items-center rounded-full border border-line-strong px-5 text-[15px] font-semibold text-charcoal hover:border-brand hover:text-brand">
                  Browse properties
                </Link>
              </div>
            </div>
          ) : (
            <>
              <h2 className="font-display text-[28px] leading-tight font-semibold text-charcoal">Send us a message</h2>
              <p className="mt-1 text-sm text-muted">Fill the form and the right team member will get back to you.</p>
              <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" error={errors.name}>
                    {(p) => (
                      <Input
                        {...p}
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value)
                          clearError('name')
                        }}
                        autoComplete="name"
                        placeholder="e.g. Ngozi Adeyemi"
                      />
                    )}
                  </Field>
                  <Field label="Phone / WhatsApp" error={errors.phone}>
                    {(p) => (
                      <Input
                        {...p}
                        type="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value)
                          clearError('phone')
                        }}
                        autoComplete="tel"
                        placeholder="0801 234 5678"
                      />
                    )}
                  </Field>
                </div>
                <Field label="Email" error={errors.email}>
                  {(p) => (
                    <Input
                      {...p}
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        clearError('email')
                      }}
                      autoComplete="email"
                      placeholder="you@email.com"
                    />
                  )}
                </Field>
                <Field label="Subject" error={errors.subject}>
                  {(p) => (
                    <Select
                      {...p}
                      value={subject}
                      onChange={(e) => {
                        setSubject(e.target.value)
                        clearError('subject')
                      }}
                    >
                      <option value="">What is your message about?</option>
                      {CONTACT_SUBJECTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Message" error={errors.message} hint={`${message.length} of 1,000 characters`}>
                  {(p) => (
                    <Textarea
                      {...p}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value)
                        clearError('message')
                      }}
                      maxLength={1000}
                      rows={5}
                      placeholder="Tell us which property or service you need help with, and the best time to reach you."
                    />
                  )}
                </Field>
                {formError && <FormMessage tone="error">{formError}</FormMessage>}
                <Button type="submit" variant="primary" loading={loading} className="w-full sm:w-auto sm:self-start sm:px-8">
                  Send message
                </Button>
                <p className="text-xs leading-relaxed text-muted">By sending this form you agree that we may contact you by phone, email or WhatsApp about your enquiry.</p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
