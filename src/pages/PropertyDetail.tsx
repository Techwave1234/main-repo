import {
  ArrowLeft,
  Bath,
  BedDouble,
  CalendarCheck,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  MapPin,
  MapPinned,
  Phone,
  Play,
  Ruler,
  ShieldCheck,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'

import { ButtonAnchor, ButtonLink } from '../components/Button'
import { InspectionScheduler } from '../components/InspectionScheduler'
import { PaymentCalculator } from '../components/PaymentCalculator'
import { Badge, VerifiedBadge } from '../components/Primitives'
import { WhatsAppIcon } from '../components/icons'
import { findProperty, type Property } from '../data'
import { cx } from '../lib/cx'
import { longDate, naira, propertyWhatsappUrl, telHref } from '../lib/format'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')

export function PropertyDetail() {
  const { slug } = useParams()
  const property = findProperty(slug)
  useDocumentTitle(property?.title)

  const [activeImg, setActiveImg] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    setActiveImg(0)
    setPlaying(false)
  }, [slug])

  if (!property) return <PropertyNotFound />

  return <PropertyView property={property} activeImg={activeImg} setActiveImg={setActiveImg} playing={playing} setPlaying={setPlaying} />
}

function PropertyView({
  property: p,
  activeImg,
  setActiveImg,
  playing,
  setPlaying,
}: {
  property: Property
  activeImg: number
  setActiveImg: (n: number) => void
  playing: boolean
  setPlaying: (v: boolean) => void
}) {
  const isRent = p.purpose === 'Rent'
  const index = Math.min(activeImg, p.images.length - 1)
  const image = p.images[index]
  const browsePath = isRent ? '/rent' : '/buy'
  const browseLabel = isRent ? 'Rent' : 'Buy'
  const mapQuery = `${p.map.lat},${p.map.lng}`

  function stepImage(delta: number) {
    setActiveImg((index + delta + p.images.length) % p.images.length)
  }

  return (
    <div className="bg-canvas pb-24 lg:pb-0">
      {/* Property header */}
      <section className="border-b border-line bg-gradient-to-b from-surface to-canvas/70">
        <div className="container-page py-6 md:py-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted">
            <Link to="/" className="hover:text-brand">
              Home
            </Link>
            <span aria-hidden>/</span>
            <Link to={browsePath} className="hover:text-brand">
              {browseLabel}
            </Link>
            <span aria-hidden>/</span>
            <span className="truncate text-ink-2">{p.title}</span>
          </nav>

          <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={isRent ? 'charcoal' : 'brand'}>{p.purpose}</Badge>
                <Badge tone="neutral">{p.type}</Badge>
                {p.verified && <VerifiedBadge />}
              </div>
              <h1 className="heading-xl mt-3 text-[clamp(1.8rem,1.2rem+2.2vw,2.9rem)] text-charcoal">{p.title}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-[15px] text-muted">
                <MapPin className="size-4 shrink-0 text-gold-ink" aria-hidden />
                {p.neighborhood}, {p.city}, {p.state}
              </p>
            </div>
            <div className="shrink-0 lg:text-right">
              <p className="text-xs font-bold tracking-[0.14em] text-muted uppercase">{isRent ? 'Annual rent' : 'Asking price'}</p>
              <p className="mt-1.5 flex items-baseline font-display text-[36px] leading-none font-semibold tracking-[-0.02em] text-charcoal tabular md:text-[42px] lg:justify-end">
                <span className="mr-1 text-[24px] font-medium text-gold-ink">₦</span>
                {naira(p.price).slice(1)}
                {isRent && <span className="ml-1 font-sans text-base font-medium tracking-normal text-muted">/year</span>}
              </p>
            </div>
          </div>

          <ul className="mt-5 flex flex-wrap gap-2 text-sm">
            {p.beds > 0 && (
              <li className="inline-flex h-10 items-center gap-2 rounded-full border border-charcoal/10 bg-surface px-4 text-[13.5px] font-semibold text-ink-2 shadow-[0_1px_2px_rgb(6_30_24/0.04)]">
                <BedDouble className="size-4 text-brand-2" aria-hidden />
                {p.beds} Bedrooms
              </li>
            )}
            {p.baths > 0 && (
              <li className="inline-flex h-10 items-center gap-2 rounded-full border border-charcoal/10 bg-surface px-4 text-[13.5px] font-semibold text-ink-2 shadow-[0_1px_2px_rgb(6_30_24/0.04)]">
                <Bath className="size-4 text-brand-2" aria-hidden />
                {p.baths} Bathrooms
              </li>
            )}
            <li className="inline-flex h-10 items-center gap-2 rounded-full border border-charcoal/10 bg-surface px-4 text-[13.5px] font-semibold text-ink-2 shadow-[0_1px_2px_rgb(6_30_24/0.04)]">
              <Ruler className="size-4 text-brand-2" aria-hidden />
              <span className="tabular">{p.sqm.toLocaleString('en-US')}</span> sqm
            </li>
            <li className="inline-flex h-10 items-center gap-2 rounded-full border border-gold/50 bg-gold-soft px-4 text-[13.5px] font-semibold text-gold-ink shadow-[0_1px_2px_rgb(212_175_55/0.2)]">
              <FileCheck2 className="size-4" aria-hidden />
              {p.titleType}
            </li>
            <li className="inline-flex h-10 items-center gap-2 rounded-full border border-charcoal/10 bg-surface px-4 text-[13.5px] font-semibold text-ink-2 shadow-[0_1px_2px_rgb(6_30_24/0.04)]">
              <CalendarDays className="size-4 text-brand-2" aria-hidden />
              Listed {longDate(p.listed)}
            </li>
          </ul>
        </div>
      </section>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-start">
        {/* Main column */}
        <div className="flex min-w-0 flex-col gap-10">
          {/* Photo gallery */}
          <section aria-label="Photo gallery">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[26px] border border-charcoal/8 bg-canvas-2 shadow-card">
              <img
                key={image}
                src={image}
                alt={`${p.title} in ${p.neighborhood}, ${p.city} — photo ${index + 1} of ${p.images.length}`}
                className="size-full object-cover"
              />
              {p.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepImage(-1)}
                    aria-label="Previous photo"
                    className="round absolute top-1/2 left-3 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-surface/90 text-charcoal shadow-[var(--shadow-pill)] backdrop-blur hover:bg-gold"
                  >
                    <ChevronLeft className="size-5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepImage(1)}
                    aria-label="Next photo"
                    className="round absolute top-1/2 right-3 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-surface/90 text-charcoal shadow-[var(--shadow-pill)] backdrop-blur hover:bg-gold"
                  >
                    <ChevronRight className="size-5" aria-hidden />
                  </button>
                  <span className="glass-dark round absolute right-3 bottom-3 inline-flex h-8 items-center rounded-full px-3 text-xs font-bold tabular">
                    {index + 1} / {p.images.length}
                  </span>
                </>
              )}
              {p.verified && (
                <span className="absolute top-3 left-3">
                  <VerifiedBadge />
                </span>
              )}
            </div>
            {p.images.length > 1 && (
              <ul className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
                {p.images.map((src, i) => (
                  <li key={`${src}-${i}`}>
                    <button
                      type="button"
                      onClick={() => setActiveImg(i)}
                      aria-label={`Show photo ${i + 1} of ${p.images.length}`}
                      aria-current={i === index}
                      className={cx(
                        'block aspect-[4/3] w-full overflow-hidden rounded-[16px] border-2 bg-canvas-2 transition-[border-color,opacity,box-shadow]',
                        i === index ? 'border-gold shadow-[0_10px_20px_-14px_rgb(212_175_55/0.8)]' : 'border-transparent opacity-65 hover:opacity-100',
                      )}
                    >
                      <img src={src} alt="" loading="lazy" className="size-full object-cover" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Description */}
          <section aria-labelledby="about-title">
            <h2 id="about-title" className="section-title text-2xl md:text-[28px]">
              About this {p.type.toLowerCase()}
            </h2>
            <p className="mt-3 text-[16.5px] leading-relaxed font-semibold text-charcoal">{p.summary}</p>
            {p.description.map((para, i) => (
              <p key={i} className="mt-3 text-[16px] leading-relaxed text-ink-2">
                {para}
              </p>
            ))}
          </section>

          {/* Features */}
          <section aria-labelledby="features-title">
            <h2 id="features-title" className="section-title text-2xl md:text-[28px]">
              Property features
            </h2>
            <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-[15px] text-ink-2">
                  <span className="round mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </section>

          {/* Video walkthrough */}
          <section aria-labelledby="video-title">
            <h2 id="video-title" className="section-title text-2xl md:text-[28px]">
              Video walkthrough
            </h2>
            <p className="mt-1.5 text-sm text-muted">Take a guided tour of the property before you book a physical inspection.</p>
            <div className="relative mt-4 aspect-video overflow-hidden rounded-[26px] border border-charcoal/10 bg-charcoal shadow-card">
              {playing ? (
                <iframe
                  className="absolute inset-0 size-full"
                  src={`https://www.youtube-nocookie.com/embed/${p.videoId}?autoplay=1&rel=0`}
                  title={`Video walkthrough of ${p.title}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  aria-label={`Play video walkthrough of ${p.title}`}
                  className="group relative block size-full text-left"
                >
                  <img src={p.images[0]} alt="" loading="lazy" className="size-full object-cover opacity-80 transition-opacity duration-300 group-hover:opacity-65" />
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent px-4 text-center text-white">
                    <span className="round inline-flex size-16 items-center justify-center rounded-full bg-gold text-charcoal shadow-[var(--shadow-float)] transition-transform duration-300 group-hover:scale-105">
                      <Play className="ml-1 size-7 fill-current" aria-hidden />
                    </span>
                    <span className="text-sm font-bold tracking-wide md:text-[15px]">Watch the video walkthrough</span>
                  </span>
                </button>
              )}
            </div>
          </section>

          {/* Neighbourhood highlights */}
          <section aria-labelledby="area-title">
            <h2 id="area-title" className="section-title text-2xl md:text-[28px]">
              Neighbourhood highlights
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              {p.neighborhood}, {p.city}, {p.state}
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {p.highlights.map((h) => (
                <li key={h} className="flex items-start gap-3.5 rounded-[18px] border border-charcoal/8 bg-surface p-4 text-[15px] leading-relaxed text-ink-2 shadow-card">
                  <span className="round inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold-soft/60 text-brand-2">
                    <MapPinned className="size-4" aria-hidden />
                  </span>
                  <span className="pt-1">{h}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Map */}
          <section aria-labelledby="map-title">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="map-title" className="section-title text-2xl md:text-[28px]">
                  Location and map
                </h2>
                <p className="mt-1.5 text-sm text-muted">
                  {p.neighborhood}, {p.city}, {p.state}
                </p>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline"
              >
                <ExternalLink className="size-4" aria-hidden />
                Open in Google Maps
              </a>
            </div>
            <div className="mt-4 overflow-hidden rounded-[26px] border border-charcoal/10 bg-canvas-2 shadow-card">
              <iframe
                title={`Google Map showing ${p.title} in ${p.neighborhood}, ${p.city}`}
                src={`https://www.google.com/maps?q=${mapQuery}&z=15&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="block h-[340px] w-full border-0"
              />
            </div>
          </section>

          {/* Installment / payment plan calculator */}
          <PaymentCalculator property={p} />
        </div>

        {/* Sidebar */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-[132px]">
          {/* Agent contact */}
          <div className="overflow-hidden rounded-[24px] border border-charcoal/8 bg-surface shadow-card">
            <div className="on-dark flex items-center gap-3.5 bg-gradient-to-br from-brand-2 to-brand-deep p-5 text-white">
              <span className="round inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-gold-2 to-gold font-display text-lg font-semibold text-charcoal ring-2 ring-white/20">
                {initials(p.agent.name)}
              </span>
              <div className="min-w-0">
                <p className="font-bold text-white">{p.agent.name}</p>
                <p className="text-sm text-white/70">{p.agent.role}</p>
              </div>
            </div>
            <div className="flex flex-col gap-2.5 p-5">
              <ButtonAnchor
                href={propertyWhatsappUrl(p)}
                target="_blank"
                rel="noopener noreferrer"
                variant="whatsapp"
                icon={<WhatsAppIcon />}
                className="w-full"
              >
                Chat on WhatsApp
              </ButtonAnchor>
              <ButtonAnchor href={telHref(p.agent.phone)} variant="call" icon={<Phone className="size-4" aria-hidden />} className="w-full">
                Call Agent · {p.agent.phone}
              </ButtonAnchor>
              <p className="mt-1 text-center text-xs text-muted">Typical reply time: under 15 minutes during working hours.</p>
              <a
                href="#book-inspection"
                className="round inline-flex h-10 items-center justify-center rounded-full border border-line-strong text-sm font-semibold text-ink-2 hover:border-brand hover:text-brand lg:hidden"
              >
                <CalendarCheck className="mr-1.5 size-4" aria-hidden />
                Book an inspection
              </a>
            </div>
          </div>

          <InspectionScheduler property={p} />

          <div className="rounded-[24px] border border-gold/40 bg-gradient-to-br from-gold-soft via-[#fdf9ee] to-ivory p-5 shadow-card">
            <p className="flex items-center gap-2 font-display text-[17px] font-semibold text-charcoal">
              <ShieldCheck className="size-4 shrink-0 text-gold-ink" aria-hidden />
              {p.verified ? 'Title checked by Emerald Acres' : 'Title review in progress'}
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
              {p.verified
                ? `Our documentation team reviewed the ${p.titleType} before this listing went live. Always inspect the original documents before payment.`
                : `This listing shows a ${p.titleType}. Our team is still reviewing the documents, so confirm the title with the agent before you pay.`}
            </p>
          </div>
        </aside>
      </div>

      {/* Sticky mobile contact bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-charcoal/8 bg-surface/95 p-3 shadow-[0_-14px_34px_-20px_rgb(6_30_24/0.45)] backdrop-blur-md lg:hidden">
        <span aria-hidden className="gold-rule absolute inset-x-0 top-0" />
        <div className="mx-auto flex max-w-xl items-center gap-2">
          <ButtonAnchor
            href={propertyWhatsappUrl(p)}
            target="_blank"
            rel="noopener noreferrer"
            variant="whatsapp"
            size="md"
            icon={<WhatsAppIcon />}
            className="flex-1 px-3"
          >
            WhatsApp
          </ButtonAnchor>
          <ButtonAnchor href={telHref(p.agent.phone)} variant="call" size="md" icon={<Phone className="size-4" aria-hidden />} className="flex-1 px-3">
            Call Agent
          </ButtonAnchor>
          <a
            href="#book-inspection"
            aria-label="Book an inspection"
            className="round inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-white hover:bg-brand-2"
          >
            <CalendarCheck className="size-5" aria-hidden />
          </a>
        </div>
      </div>
    </div>
  )
}

function PropertyNotFound() {
  return (
    <section className="container-page flex flex-col items-center py-20 text-center md:py-28">
      <span className="round mb-5 inline-flex size-16 items-center justify-center rounded-full bg-brand-soft text-brand">
        <FileCheck2 className="size-7" aria-hidden />
      </span>
      <h1 className="heading-xl text-[clamp(2rem,1.4rem+2vw,3rem)] text-charcoal">This property is no longer listed</h1>
      <p className="mt-3 max-w-md text-[16px] text-muted">It may have been sold, rented or removed. Browse current listings or talk to an agent.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        <ButtonLink to="/buy" variant="primary" icon={<ArrowLeft className="size-4" aria-hidden />}>
          Browse properties
        </ButtonLink>
        <ButtonLink to="/contact" variant="outline">
          Contact us
        </ButtonLink>
      </div>
    </section>
  )
}
