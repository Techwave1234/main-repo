import { BadgeCheck, Bath, BedDouble, CalendarCheck, Camera, FileCheck2, MapPin, Ruler } from 'lucide-react'
import { Link } from 'react-router'

import type { Property } from '../data'
import { cx } from '../lib/cx'
import { naira, propertyPath, propertyWhatsappUrl } from '../lib/format'
import { ButtonLink } from './Button'
import { WhatsAppIcon } from './icons'

/** Listing card used on the home page, search results and city pages. */
export function PropertyCard({ property: p, className }: { property: Property; className?: string }) {
  const to = propertyPath(p.slug)
  const alt = `${p.title} in ${p.neighborhood}, ${p.city}, ${p.state}`
  const price = naira(p.price)
  const photoCount = p.images.length

  return (
    <article
      className={cx(
        'group flex flex-col overflow-hidden rounded-[24px] border border-charcoal/8 bg-surface shadow-card transition-[box-shadow,transform,border-color] duration-[var(--duration-base)] hover:-translate-y-1 hover:border-gold/40 hover:shadow-float',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-canvas-2">
        <Link to={to} aria-label={`View ${p.title}`} className="block size-full">
          <img
            src={p.images[0]}
            alt={alt}
            loading="lazy"
            className="size-full object-cover transition-transform duration-[700ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.06]"
          />
        </Link>
        <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-ink/55 via-transparent to-black/10" />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3.5">
          <span
            className={cx(
              'round inline-flex h-7 items-center gap-1.5 rounded-full border border-white/15 px-3 text-[11.5px] font-bold tracking-[0.04em] text-white backdrop-blur-md',
              p.purpose === 'Rent' ? 'bg-charcoal/80' : 'bg-brand-deep/85',
            )}
          >
            <span className="size-1.5 rounded-full bg-gold" aria-hidden />
            {p.purpose}
          </span>
        </div>
        <span className="pointer-events-none absolute right-3.5 bottom-3.5 inline-flex h-6 items-center gap-1 rounded-full border border-white/20 bg-black/45 px-2.5 text-[10.5px] font-bold text-white backdrop-blur-md">
          <Camera className="size-3" aria-hidden />
          1/{photoCount} photos
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-baseline font-display text-[28px] leading-none font-semibold tracking-[-0.015em] text-charcoal tabular">
          <span className="mr-0.5 text-[20px] font-medium text-gold-ink">₦</span>
          {price.slice(1)}
          {p.purpose === 'Rent' && <span className="ml-1 font-sans text-[13px] font-medium tracking-normal text-muted">/year</span>}
        </p>

        <h3 className="mt-3 text-[17px] leading-snug font-bold tracking-[-0.01em] text-charcoal">
          <Link to={to} className="transition-colors duration-200 hover:text-brand">
            {p.title}
          </Link>
        </h3>

        <p className="mt-1.5 flex items-start gap-1.5 text-[13.5px] text-muted">
          <MapPin className="mt-0.5 size-4 shrink-0 text-gold-ink" aria-hidden />
          <span>
            {p.neighborhood}, {p.city}, {p.state}
          </span>
        </p>

        <dl className="mt-4 grid grid-cols-[0.7fr_0.7fr_1fr_1.55fr] divide-x divide-line overflow-hidden rounded-[14px] border border-line bg-canvas/70">
          <div className="px-2.5 py-2">
            <dt className="text-[9px] font-bold tracking-[0.12em] text-muted uppercase">Beds</dt>
            <dd className="mt-0.5 inline-flex items-center gap-1 text-[13px] font-bold text-charcoal tabular">
              <BedDouble className="size-3.5 text-brand-2" aria-hidden />
              {p.beds > 0 ? p.beds : '—'}
            </dd>
          </div>
          <div className="px-2.5 py-2">
            <dt className="text-[9px] font-bold tracking-[0.12em] text-muted uppercase">Baths</dt>
            <dd className="mt-0.5 inline-flex items-center gap-1 text-[13px] font-bold text-charcoal tabular">
              <Bath className="size-3.5 text-brand-2" aria-hidden />
              {p.baths > 0 ? p.baths : '—'}
            </dd>
          </div>
          <div className="px-2.5 py-2">
            <dt className="text-[9px] font-bold tracking-[0.12em] text-muted uppercase">Land size</dt>
            <dd className="mt-0.5 inline-flex items-center gap-1 text-[13px] font-bold text-charcoal tabular">
              <Ruler className="size-3.5 text-brand-2" aria-hidden />
              {p.sqm.toLocaleString('en-US')} <span className="text-[10px] font-semibold text-muted">sqm</span>
            </dd>
          </div>
          <div className="px-2.5 py-2">
            <dt className="text-[9px] font-bold tracking-[0.12em] text-muted uppercase">Title</dt>
            <dd className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11.5px] leading-tight font-bold text-charcoal">
              <span className="inline-flex items-center gap-1">
                <FileCheck2 className="size-3.5 shrink-0 text-gold-ink" aria-hidden />
                {p.titleType}
              </span>
              {p.verified ? (
                <span className="inline-flex items-center gap-0.5 rounded-full border border-gold/60 bg-gradient-to-b from-gold-2 to-gold px-1.5 py-px text-[9px] font-bold tracking-[0.04em] text-charcoal uppercase shadow-[0_4px_10px_-6px_rgb(212_175_55/0.9)]">
                  <BadgeCheck className="size-3" aria-hidden />
                  Verified
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-line-strong bg-surface px-1.5 py-px text-[9px] font-bold tracking-[0.04em] text-muted uppercase">
                  Pending
                </span>
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center gap-2 pt-4">
          <ButtonLink
            to={`${to}#book-inspection`}
            variant="primary"
            size="sm"
            className="flex-1"
            icon={<CalendarCheck className="size-4" aria-hidden />}
          >
            Book Inspection
          </ButtonLink>
          <a
            href={propertyWhatsappUrl(p)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp Agent — ${p.title}`}
            title="WhatsApp Agent"
            className="round inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#17935a] to-[#0f7345] text-white shadow-[0_12px_24px_-16px_rgb(15_115_69/0.85),inset_0_1px_0_rgb(255_255_255/0.14)] transition-[background-color,color,box-shadow,transform,filter] duration-[var(--duration-fast)] ease-[var(--ease-out-soft)] hover:from-[#1a9f63] hover:to-[#128c4a] active:scale-[0.97]"
          >
            <WhatsAppIcon className="size-4" />
          </a>
        </div>
      </div>
    </article>
  )
}
