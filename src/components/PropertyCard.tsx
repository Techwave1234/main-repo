import { Bath, BedDouble, FileCheck2, MapPin, Phone, Ruler } from 'lucide-react'
import { Link } from 'react-router'

import type { Property } from '../data'
import { cx } from '../lib/cx'
import { naira, propertyPath, propertyWhatsappUrl, telHref } from '../lib/format'
import { ButtonAnchor } from './Button'
import { VerifiedBadge } from './Primitives'
import { WhatsAppIcon } from './icons'

/** Listing card used on the home page, search results and city pages. */
export function PropertyCard({ property: p, className }: { property: Property; className?: string }) {
  const to = propertyPath(p.slug)
  const alt = `${p.title} in ${p.neighborhood}, ${p.city}, ${p.state}`
  const price = naira(p.price)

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
          {p.verified && <VerifiedBadge compact />}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="flex items-baseline font-display text-[28px] leading-none font-semibold tracking-[-0.015em] text-charcoal tabular">
            <span className="mr-0.5 text-[20px] font-medium text-gold-ink">₦</span>
            {price.slice(1)}
            {p.purpose === 'Rent' && <span className="ml-1 font-sans text-[13px] font-medium tracking-normal text-muted">/year</span>}
          </p>
          <span className="round mt-0.5 shrink-0 rounded-full border border-charcoal/10 bg-canvas px-2.5 py-1 text-[10.5px] font-bold tracking-[0.08em] text-ink-2 uppercase">{p.type}</span>
        </div>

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

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line/80 pt-3.5 text-[13px] font-semibold text-ink-2">
          {p.beds > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="size-4 text-brand-2" aria-hidden />
              {p.beds} Beds
            </span>
          )}
          {p.baths > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <Bath className="size-4 text-brand-2" aria-hidden />
              {p.baths} Baths
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Ruler className="size-4 text-brand-2" aria-hidden />
            <span className="tabular">{p.sqm.toLocaleString('en-US')}</span> sqm
          </span>
        </div>

        <p className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-bold tracking-[0.06em] text-gold-ink uppercase">
          <FileCheck2 className="size-4" aria-hidden />
          Title: {p.titleType}
        </p>

        <div className="mt-auto flex flex-col gap-2 pt-4 md:flex-row">
          <ButtonAnchor
            href={propertyWhatsappUrl(p)}
            target="_blank"
            rel="noopener noreferrer"
            variant="whatsapp"
            size="sm"
            className="flex-1"
            icon={<WhatsAppIcon />}
            aria-label={`Chat on WhatsApp about ${p.title}`}
          >
            Chat on WhatsApp
          </ButtonAnchor>
          <ButtonAnchor
            href={telHref(p.agent.phone)}
            variant="call"
            size="sm"
            className="flex-1"
            icon={<Phone className="size-4" aria-hidden />}
            aria-label={`Call agent ${p.agent.name} about ${p.title}`}
          >
            Call Agent
          </ButtonAnchor>
        </div>
      </div>
    </article>
  )
}
