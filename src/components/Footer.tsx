import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router'

import { FEATURED_CITIES, OFFICES, SITE } from '../data'
import { telHref, whatsappUrl } from '../lib/format'
import { ButtonAnchor } from './Button'
import { Logo } from './Logo'
import { SocialIcon, WhatsAppIcon } from './icons'

const QUICK_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/buy', label: 'Buy Houses & Land' },
  { to: '/buy?purpose=Buy%20Land', label: 'Buy Land' },
  { to: '/rent', label: 'Rent a Home' },
  { to: '/list-property', label: 'List Your Property' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
]

const linkClass = 'inline-flex min-h-9 items-center text-[15px] text-white/70 transition-colors duration-200 hover:text-gold-2'
const headingClass = 'mb-4 flex items-center gap-2.5 font-display text-[19px] font-semibold text-white'

export function Footer() {
  const supportUrl = whatsappUrl(SITE.whatsapp, `Hello ${SITE.name} support, I need help with a property.`)
  return (
    <footer className="on-dark relative overflow-hidden bg-charcoal text-white">
      <div aria-hidden className="gold-rule w-full" />
      <span aria-hidden className="pointer-events-none absolute -top-40 right-[-80px] size-[420px] rounded-full bg-gold/10 blur-3xl" />
      <span aria-hidden className="pointer-events-none absolute bottom-[-160px] left-[-80px] size-[360px] rounded-full bg-brand-2/25 blur-3xl" />

      <div className="container-page relative grid gap-12 py-16 lg:grid-cols-[1.4fr_0.7fr_0.9fr_1.25fr]">
        {/* Brand */}
        <div className="flex flex-col gap-6">
          <Logo tone="dark" />
          <p className="max-w-xs text-[15px] leading-relaxed text-white/65">
            {SITE.tagline} Buy, rent or list with confidence, from Abuja to Lagos and every state in between.
          </p>
          <ul className="flex items-center gap-2.5" aria-label="Social media">
            {SITE.socials.map((s) => (
              <li key={s.id}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="round inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/80 transition-[background-color,color,border-color] duration-200 hover:border-gold hover:bg-gold hover:text-charcoal"
                >
                  <SocialIcon id={s.id} />
                </a>
              </li>
            ))}
          </ul>
          <p className="max-w-xs rounded-[12px] border border-gold/20 bg-gold/5 px-3.5 py-2.5 text-xs leading-relaxed text-white/55">
            {SITE.name} is an independent real estate business serving clients across Nigeria.
          </p>
        </div>

        {/* Quick links */}
        <div>
          <h2 className={headingClass}>
            <span className="h-px w-4 bg-gold" aria-hidden />
            Quick links
          </h2>
          <ul className="flex flex-col">
            {QUICK_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={linkClass}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Cities */}
        <div>
          <h2 className={headingClass}>
            <span className="h-px w-4 bg-gold" aria-hidden />
            Featured cities
          </h2>
          <ul className="flex flex-col">
            {FEATURED_CITIES.map((c) => (
              <li key={c.city}>
                <Link to={`/buy?state=${encodeURIComponent(c.state)}`} className={linkClass}>
                  Property in {c.city}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h2 className={headingClass}>
            <span className="h-px w-4 bg-gold" aria-hidden />
            Contact our offices
          </h2>
          <ul className="flex flex-col gap-3.5 text-[15px] text-white/70">
            {OFFICES.map((o) => (
              <li key={o.city} className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-2" aria-hidden />
                <span>
                  <span className="block font-semibold text-white">{o.city}</span>
                  {o.address}
                </span>
              </li>
            ))}
            <li className="flex items-start gap-2.5">
              <Phone className="mt-1 size-4 shrink-0 text-gold-2" aria-hidden />
              <a href={telHref(SITE.phone)} className="inline-flex min-h-6 items-center font-semibold text-white transition-colors hover:text-gold-2">
                {SITE.phone}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-1 size-4 shrink-0 text-gold-2" aria-hidden />
              <a href={`mailto:${SITE.email}`} className="inline-flex min-h-6 items-center break-all transition-colors hover:text-gold-2">
                {SITE.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-1 size-4 shrink-0 text-gold-2" aria-hidden />
              <span>{SITE.hours}</span>
            </li>
          </ul>
          <ButtonAnchor href={supportUrl} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="sm" icon={<WhatsAppIcon />} className="mt-5">
            WhatsApp support
          </ButtonAnchor>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          <p>All prices in Nigerian Naira (₦).</p>
        </div>
      </div>
    </footer>
  )
}
