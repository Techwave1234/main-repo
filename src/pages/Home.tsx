import { ArrowRight, ArrowUpRight, BadgeCheck, Check } from 'lucide-react'
import { Link } from 'react-router'

import { ButtonLink } from '../components/Button'
import { PropertyCard } from '../components/PropertyCard'
import { SectionHeading } from '../components/Primitives'
import { SearchBar } from '../components/SearchBar'
import { FEATURED_CITIES, PHOTOS, SITE } from '../data'
import { useListings } from '../lib/listings'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const STEPS = [
  { n: '01', title: 'Search and shortlist', body: 'Filter by purpose, state, city, price, bedrooms, property type and title status.' },
  { n: '02', title: 'Book an inspection', body: 'Pick an in-person site visit or a live video tour at a time that suits you.' },
  { n: '03', title: 'Verify the title', body: 'Review the title documents with our team before you commit any money.' },
  { n: '04', title: 'Pay safely and move in', body: 'Agree clear terms in writing, pay through traceable channels and collect your keys.' },
]

export function Home() {
  useDocumentTitle()
  const { properties } = useListings()
  const featured = properties.filter((p) => p.featured).slice(0, 6)
  const goals = [
    { title: 'Buy a home', body: 'Duplexes, bungalows and flats with checked titles.', to: '/buy?purpose=Buy%20House', image: PHOTOS.duplex1, count: properties.filter((p) => p.purpose === 'Buy House').length },
    { title: 'Buy land', body: 'Dry land and serviced estate plots, ready to build.', to: '/buy?purpose=Buy%20Land', image: PHOTOS.landEstate, count: properties.filter((p) => p.purpose === 'Buy Land').length },
    { title: 'Rent a home', body: 'Flats, duplexes and commercial space for rent.', to: '/rent', image: PHOTOS.flatInterior, count: properties.filter((p) => p.purpose === 'Rent').length },
  ]

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-brand-ink">
        <img
          src={PHOTOS.hero}
          alt="Modern Nigerian duplex home with warm lights and palm trees at dusk"
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-brand-ink via-brand-deep/90 to-charcoal/35" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-ink/75 via-transparent to-brand-ink/25" />
        <div className="on-dark container-page relative pt-14 pb-36 md:pt-20 md:pb-44 lg:pt-24 lg:pb-48">
          <div className="max-w-3xl animate-fade-up text-white">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/8 px-4 py-1.5 text-[10.5px] font-bold tracking-[0.16em] text-gold-3 uppercase backdrop-blur-md">
              <BadgeCheck className="size-4" aria-hidden />
              Title verification · Land Registry search · Zero hidden fees
            </p>
            <h1 className="heading-xl mt-6 text-display text-white">
              Find a place you’ll be proud to <span className="text-gold-2 italic">call yours.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/80 md:text-lg">
              Verified homes, flats and land across Nigeria, with checked titles, transparent agency fees and inspections you can book in minutes.
            </p>
            <ul className="mt-7 flex flex-wrap gap-x-7 gap-y-2.5 text-[13.5px] font-semibold tracking-wide text-white/85">
              {['Verified Title badges', 'Live video or in-person tours', 'Direct WhatsApp contact'].map((t) => (
                <li key={t} className="inline-flex items-center gap-2">
                  <span className="round inline-flex size-5 items-center justify-center rounded-full bg-gradient-to-b from-gold-2 to-gold text-charcoal">
                    <Check className="size-3" strokeWidth={3} aria-hidden />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <span aria-hidden className="gold-rule absolute inset-x-0 bottom-0" />
      </section>

      {/* Smart search bar overlapping the hero */}
      <div className="container-page relative z-10 -mt-24 animate-fade-up [animation-delay:120ms] md:-mt-28">
        <SearchBar />
      </div>

      {/* Asymmetric market trust and title verification strip */}
      <section aria-label="Market trust and title verification" className="container-page mt-10">
        <div className="grid gap-px overflow-hidden rounded-[24px] border border-line bg-line shadow-card lg:grid-cols-12">
          <div className="bg-surface p-7 md:p-9 lg:col-span-7">
            <p className="eyebrow">Live market trust bar</p>
            <div className="mt-6 grid gap-7 sm:grid-cols-[1.15fr_1fr] sm:items-start">
              <div>
                <p className="font-display text-[clamp(3.4rem,2.4rem+2.6vw,5.2rem)] leading-[0.9] font-semibold tracking-[-0.035em] text-brand">
                  ₦48B<span className="text-gold">+</span>
                </p>
                <p className="mt-3 text-[12px] font-bold tracking-[0.18em] text-charcoal uppercase">Verified Inventory</p>
                <p className="mt-2 max-w-[24ch] text-[13.5px] leading-relaxed text-muted">
                  Homes, land and commercial space with checked titles across Nigeria.
                </p>
              </div>
              <dl className="grid gap-5 border-t border-line pt-5 sm:border-t-0 sm:border-l sm:border-line sm:pt-0 sm:pl-6">
                <div>
                  <dt className="font-display text-[clamp(1.9rem,1.5rem+1vw,2.5rem)] leading-none font-semibold tracking-[-0.02em] text-charcoal tabular">
                    100%
                  </dt>
                  <dd className="mt-1.5 text-[13px] leading-snug text-ink-2">Physical Title Search at the Land Registry</dd>
                </div>
                <div>
                  <dt className="font-display text-[clamp(1.9rem,1.5rem+1vw,2.5rem)] leading-none font-semibold tracking-[-0.02em] text-charcoal">Zero</dt>
                  <dd className="mt-1.5 text-[13px] leading-snug text-ink-2">Hidden Agency Fees</dd>
                </div>
              </dl>
            </div>
          </div>
          <div className="bg-surface p-7 md:p-9 lg:col-span-5">
            <h2 className="eyebrow">How our title verification works</h2>
            <ol className="mt-6 flex flex-col gap-5">
              {[
                { n: '01', title: 'Land Registry search', body: 'Our documentation team runs a physical search on the title at the state land registry.' },
                { n: '02', title: 'Survey and ownership check', body: 'We confirm the survey plan, boundaries and the true owner before listing.' },
                { n: '03', title: 'Gold Verified Title badge', body: 'Only properties that pass the check carry the gold Verified Title badge.' },
              ].map((s) => (
                <li key={s.n} className="flex items-start gap-4">
                  <span className="font-display text-[22px] leading-none font-semibold text-gold-ink tabular">{s.n}</span>
                  <div className="border-l border-line pl-4">
                    <h3 className="text-[15px] font-bold text-charcoal">{s.title}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Featured listings */}
      <section aria-labelledby="featured-title" className="mt-20 border-y border-line bg-surface py-16 md:mt-24 md:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Hand-picked for you"
            title={<span id="featured-title">Featured properties</span>}
            body="A selection of verified homes, land and rentals from our agents across Nigeria. Every card shows the price, key specs and title type up front."
            action={
              <>
                <ButtonLink to="/buy" variant="outline" icon={<ArrowUpRight className="size-4" aria-hidden />}>
                  Buy properties
                </ButtonLink>
                <ButtonLink to="/rent" variant="primary" icon={<ArrowUpRight className="size-4" aria-hidden />}>
                  Rent a home
                </ButtonLink>
              </>
            }
          />
          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {featured.map((p) => (
              <li key={p.slug}>
                <PropertyCard property={p} className="h-full" />
              </li>
            ))}
            {featured.length === 0 && (
              <li className="rounded-[24px] border border-line bg-canvas p-8 text-center text-sm text-muted sm:col-span-2 xl:col-span-3">
                No featured listings right now. Use the search above or browse all properties.
              </li>
            )}
          </ul>
          <div className="mt-10 flex justify-center">
            <ButtonLink to="/buy" variant="primary" iconRight={<ArrowRight className="size-4" aria-hidden />}>
              Browse houses & land for sale
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Browse by goal */}
      <section aria-labelledby="goals-title" className="container-page mt-16 md:mt-20">
        <SectionHeading
          eyebrow="Start with your goal"
          title={<span id="goals-title">What are you looking for?</span>}
          body="Choose your goal and we will show you the right listings, already filtered."
        />
        <ul className="grid gap-5 md:grid-cols-3">
          {goals.map((g) => (
            <li key={g.title}>
              <Link
                to={g.to}
                className="group relative isolate block h-64 overflow-hidden rounded-[24px] shadow-card ring-1 ring-charcoal/10 transition-[box-shadow,transform] duration-[var(--duration-base)] hover:-translate-y-1 hover:shadow-float md:h-80"
              >
                <img
                  src={g.image}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-[700ms] ease-[var(--ease-out-soft)] group-hover:scale-105"
                />
                <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-ink/95 via-brand-deep/45 to-transparent" />
                <div className="flex h-full flex-col justify-end p-6 text-white md:p-7">
                  <span className="round mb-3 inline-flex h-7 w-fit items-center rounded-full bg-gradient-to-b from-gold-2 to-gold px-3 text-[11.5px] font-bold text-charcoal shadow-[0_8px_18px_-10px_rgb(212_175_55/0.95)]">
                    {g.count} {g.count === 1 ? 'listing' : 'listings'}
                  </span>
                  <h3 className="font-display text-[28px] leading-tight font-semibold text-white md:text-[32px]">{g.title}</h3>
                  <p className="mt-1.5 max-w-xs text-sm text-white/75">{g.body}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold tracking-wide text-gold-2 uppercase">
                    Explore listings <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured cities */}
      <section aria-labelledby="cities-title" className="mt-20 border-y border-line bg-surface py-16 md:mt-24 md:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Where we operate"
            title={<span id="cities-title">Featured cities</span>}
            body="Quick links to homes, flats and land in Nigeria’s busiest property markets."
            action={
              <ButtonLink to="/buy" variant="outline" iconRight={<ArrowUpRight className="size-4" aria-hidden />}>
                All states + FCT
              </ButtonLink>
            }
          />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_CITIES.map((c) => {
              const count = properties.filter((p) => p.state === c.state && p.purpose !== 'Rent').length
              return (
                <li key={c.city}>
                  <Link
                    to={`/buy?state=${encodeURIComponent(c.state)}`}
                    className="group relative isolate block aspect-[4/3] overflow-hidden rounded-[24px] shadow-card ring-1 ring-charcoal/10 transition-[box-shadow,transform] duration-[var(--duration-base)] hover:-translate-y-1 hover:shadow-float"
                  >
                    <img
                      src={c.image}
                      alt={`${c.city}, ${c.state}`}
                      loading="lazy"
                      className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-[700ms] ease-[var(--ease-out-soft)] group-hover:scale-105"
                    />
                    <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-ink/95 via-brand-deep/35 to-transparent" />
                    <span className="round absolute top-4 left-4 inline-flex h-7 items-center rounded-full border border-white/40 bg-white/90 px-3 text-[11.5px] font-bold text-charcoal backdrop-blur">
                      {count} {count === 1 ? 'property' : 'properties'}
                    </span>
                    <div className="flex h-full flex-col justify-end p-5 text-white md:p-6">
                      <p className="text-[10.5px] font-bold tracking-[0.18em] text-gold-2 uppercase">{c.state}</p>
                      <h3 className="font-display mt-0.5 text-[30px] leading-tight font-semibold text-white">{c.city}</h3>
                      <p className="mt-1 hidden text-[13.5px] text-white/70 sm:block">{c.blurb}</p>
                      <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold tracking-wide text-white uppercase">
                        View properties <ArrowRight className="size-4 text-gold-2 transition-transform group-hover:translate-x-1" aria-hidden />
                      </span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* How it works + landlord CTA */}
      <section aria-labelledby="how-title" className="container-page mt-16 md:mt-24">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[28px] border border-charcoal/8 bg-surface p-7 shadow-card md:p-11">
            <p className="eyebrow">How it works</p>
            <h2 id="how-title" className="heading-xl mt-3 text-[clamp(1.9rem,1.3rem+1.7vw,2.7rem)] text-charcoal">
              From first search to your keys, in four clear steps.
            </h2>
            <ol className="mt-9 grid gap-x-8 gap-y-8 sm:grid-cols-2">
              {STEPS.map((s) => (
                <li key={s.n} className="flex gap-4">
                  <span className="round inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gradient-to-br from-brand-2 to-brand-deep font-display text-lg font-semibold text-gold-2 shadow-[0_10px_20px_-14px_rgb(6_78_59/0.9)]">
                    {s.n}
                  </span>
                  <div>
                    <h3 className="text-[16.5px] font-bold tracking-[-0.01em] text-charcoal">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="on-dark relative isolate flex flex-col justify-between overflow-hidden rounded-[28px] border border-gold/25 bg-gradient-to-br from-brand-2 via-brand to-brand-deep p-7 text-white shadow-float md:p-11">
            <span aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-gold/25 blur-3xl" />
            <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgb(212_175_55/0.18),transparent_55%)]" />
            <div className="relative">
              <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/8 px-3.5 py-1.5 text-[10.5px] font-bold tracking-[0.16em] text-gold-3 uppercase">
                For landlords & property owners
              </p>
              <h2 className="font-display mt-5 text-[clamp(1.9rem,1.3rem+1.7vw,2.6rem)] leading-[1.08] font-semibold text-white">
                Own a property? Let’s find the right buyer or tenant.
              </h2>
              <ul className="mt-6 flex flex-col gap-3 text-[15px] text-white/85">
                {['Free listing review by our team', 'Verified buyers and renters nationwide', 'Direct WhatsApp enquiries straight to you', 'You choose the time for every inspection'].map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <span className="round mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-gold-2 to-gold text-charcoal">
                      <Check className="size-3" strokeWidth={3} aria-hidden />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative mt-9 flex flex-wrap gap-2.5">
              <ButtonLink to="/list-property" variant="gold" size="lg" iconRight={<ArrowRight className="size-4" aria-hidden />}>
                List Your Property
              </ButtonLink>
              <ButtonLink to="/contact" variant="white" size="lg">
                Talk to our team
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* Support line */}
      <section className="container-page mt-12">
        <div className="flex flex-col items-center justify-between gap-5 rounded-[24px] border border-gold/40 bg-gradient-to-r from-gold-soft via-[#fdf9ee] to-gold-soft px-6 py-7 text-center shadow-card md:flex-row md:px-9 md:text-left">
          <div>
            <h2 className="font-display text-2xl font-semibold text-charcoal">Not sure where to start?</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
              Call or WhatsApp {SITE.name} on <span className="font-semibold text-charcoal">{SITE.phone}</span>. We help you shortlist and book inspections free of charge.
            </p>
          </div>
          <ButtonLink to="/contact" variant="primary" iconRight={<ArrowRight className="size-4" aria-hidden />}>
            Contact us
          </ButtonLink>
        </div>
      </section>
    </>
  )
}
