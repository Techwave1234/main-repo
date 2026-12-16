import { Menu, Phone, Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'

import { SITE } from '../data'
import { cx } from '../lib/cx'
import { useListings } from '../lib/listings'
import { whatsappUrl } from '../lib/format'
import { ButtonAnchor, ButtonLink } from './Button'
import { Logo } from './Logo'
import { WhatsAppIcon } from './icons'

export const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/buy', label: 'Buy Houses & Land' },
  { to: '/rent', label: 'Rent' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
] as const

export function Header() {
  const [menu, setMenu] = useState(false)
  const { pathname, search } = useLocation()
  const { findProperty } = useListings()

  useEffect(() => {
    setMenu(false)
  }, [pathname, search])

  useEffect(() => {
    if (!menu) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [menu])

  const slug = pathname.startsWith('/property/') ? pathname.split('/')[2] : undefined
  const detail = slug ? findProperty(slug) : undefined

  function isActive(to: string, end?: boolean) {
    if (end) return pathname === to
    if (pathname === to || pathname.startsWith(to + '/')) return true
    if (to === '/buy' && detail && detail.purpose !== 'Rent') return true
    if (to === '/rent' && detail && detail.purpose === 'Rent') return true
    return false
  }

  return (
    <header className="sticky top-0 z-40">
      {/* Utility strip: trust signals and direct WhatsApp chat */}
      <div className="on-dark border-b border-gold/25 bg-brand-deep text-white">
        <div className="container-page flex h-9 items-center justify-between gap-3 text-[11px] tracking-wide text-white/85 sm:text-[11.5px]">
          <p className="flex min-w-0 items-center gap-2 truncate">
            <span className="inline-block size-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
            <span className="truncate">
              RC: 1849201 <span className="text-gold-2">•</span> LASRERA &amp; REDAN Verified
            </span>
          </p>
          <a
            href={whatsappUrl(SITE.whatsapp, `Hello ${SITE.name}, I would like to speak with an agent about a property.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-white transition-colors hover:text-gold-2"
          >
            <WhatsAppIcon className="size-3.5 text-gold-2" />
            Chat on WhatsApp
          </a>
        </div>
      </div>

      {/* Main bar */}
      <div className="border-b border-charcoal/8 bg-surface/90 shadow-[0_12px_32px_-28px_rgb(6_30_24/0.6)] backdrop-blur-xl">
        <div className="container-page flex h-[76px] items-center justify-between gap-4 md:h-20">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-1.5 xl:flex">
            {NAV.map((n) => {
              const active = isActive(n.to, 'end' in n ? n.end : undefined)
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  aria-current={active ? 'page' : undefined}
                  className={cx(
                    'round relative inline-flex h-10 items-center rounded-full px-4 text-[14.5px] transition-colors duration-[var(--duration-fast)]',
                    active ? 'font-bold text-brand' : 'font-semibold text-ink-2 hover:bg-canvas-2/70 hover:text-brand',
                  )}
                >
                  {n.label}
                  <span
                    aria-hidden
                    className={cx(
                      'absolute bottom-0.5 left-1/2 h-[2px] -translate-x-1/2 rounded-full bg-gold transition-all duration-200',
                      active ? 'w-5 opacity-100' : 'w-0 opacity-0',
                    )}
                  />
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={SITE.phoneHref}
              className="round mr-1 hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-charcoal transition-colors hover:bg-gold-soft lg:inline-flex"
            >
              <Phone className="size-4 text-brand-2" aria-hidden />
              <span className="tabular">{SITE.phone}</span>
            </a>
            <span className="hidden sm:block">
              <ButtonLink to="/list-property" variant="gold" size="md" icon={<Plus className="size-4" aria-hidden />}>
                List Your Property
              </ButtonLink>
            </span>
            <button
              type="button"
              onClick={() => setMenu(true)}
              aria-label="Open menu"
              aria-expanded={menu}
              className="round inline-flex size-11 items-center justify-center rounded-full bg-gradient-to-b from-brand-2 to-brand text-white shadow-[0_10px_20px_-14px_rgb(6_78_59/0.9)] hover:from-brand-3 hover:to-brand-2 xl:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menu && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-brand-ink/70 backdrop-blur-[3px]" onClick={() => setMenu(false)} />
          <div className="on-dark absolute inset-y-0 right-0 flex w-[min(370px,90vw)] flex-col gap-6 overflow-y-auto bg-gradient-to-b from-brand-deep to-brand-ink p-5 text-white shadow-[var(--shadow-float)]">
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />
            <div className="flex items-center justify-between gap-3">
              <Logo tone="dark" onClick={() => setMenu(false)} />
              <button
                type="button"
                onClick={() => setMenu(false)}
                aria-label="Close menu"
                className="round inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition-colors hover:bg-gold hover:text-charcoal"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV.map((n) => {
                const active = isActive(n.to, 'end' in n ? n.end : undefined)
                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setMenu(false)}
                    aria-current={active ? 'page' : undefined}
                    className={cx(
                      'round flex min-h-12 items-center rounded-[12px] px-4 text-[16px] font-semibold transition-colors',
                      active ? 'bg-white/10 text-gold-2' : 'text-white/80 hover:bg-white/5 hover:text-white',
                    )}
                  >
                    {n.label}
                  </Link>
                )
              })}
              <Link
                to="/list-property"
                onClick={() => setMenu(false)}
                className="round mt-2 flex min-h-12 items-center justify-between rounded-full bg-gradient-to-b from-gold-2 to-gold px-5 text-[15px] font-bold text-charcoal shadow-[var(--shadow-gold)]"
              >
                List Your Property
                <Plus className="size-4" aria-hidden />
              </Link>
            </nav>
            <div className="mt-auto flex flex-col gap-2.5 border-t border-white/10 pt-5">
              <ButtonAnchor
                href={whatsappUrl(SITE.whatsapp, `Hello ${SITE.name}, I would like to speak with an agent about a property.`)}
                target="_blank"
                rel="noopener noreferrer"
                variant="whatsapp"
                icon={<WhatsAppIcon />}
              >
                Chat on WhatsApp
              </ButtonAnchor>
              <ButtonAnchor href={SITE.phoneHref} variant="white" icon={<Phone className="size-4" aria-hidden />}>
                <span className="lg:hidden">Call {SITE.phone}</span>
                <span className="hidden lg:inline">Call our team</span>
              </ButtonAnchor>
              <p className="mt-1.5 text-center text-xs text-white/50">{SITE.hours}</p>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
