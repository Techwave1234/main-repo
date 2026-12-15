import { ArrowRight, BadgeCheck, HandCoins, MapPinned, ScanSearch, ShieldCheck, Users } from 'lucide-react'
import { Link } from 'react-router'

import { ButtonLink } from '../components/Button'
import { SectionHeading } from '../components/Primitives'
import { SITE } from '../data'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const VALUES = [
  { icon: ShieldCheck, title: 'Verified before visible', body: 'Every title is checked before a listing earns the gold Verified Title badge. Listings still under review say so clearly.' },
  { icon: MapPinned, title: 'Nationwide, not just the big cities', body: 'We cover all 36 states and the FCT, with local agents who know the streets, prices and documents in their area.' },
  { icon: HandCoins, title: 'Fees you can see up front', body: 'Agency and legal fees are agreed in writing before any inspection or payment. No surprise charges.' },
  { icon: Users, title: 'One marketplace for buy and rent', body: 'Houses, land, commercial space and rentals sit in one place, with direct WhatsApp and phone contact on every listing.' },
]

const VETTING = [
  { n: '01', title: 'Document review', body: 'We review the Certificate of Occupancy, Right of Occupancy, Governor’s Consent, Excision or Registered Survey, and check the names against the seller.' },
  { n: '02', title: 'Physical inspection', body: 'An agent visits the property to confirm it exists, matches the description and has no obvious boundary or access problems.' },
  { n: '03', title: 'Badge or honest status', body: 'Vetted listings get the gold Verified Title badge. Listings still under review show a clear note so you know what to confirm.' },
  { n: '04', title: 'Checks before you pay', body: 'We advise you to inspect original documents and use traceable payments. Our agents walk you through every step.' },
]

export function About() {
  useDocumentTitle('About Us')

  return (
    <div className="bg-canvas">
      {/* Header band */}
      <section className="on-dark relative isolate overflow-hidden bg-gradient-to-br from-brand-2 via-brand to-brand-deep text-white">
        <span aria-hidden className="pointer-events-none absolute -top-28 right-[-60px] size-96 rounded-full bg-gold/20 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
        <div className="container-page relative py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-white/65">
            <Link to="/" className="hover:text-gold-2">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="text-gold-2">About Us</span>
          </nav>
          <p className="eyebrow-light mt-5">About {SITE.name}</p>
          <h1 className="heading-xl mt-3 max-w-3xl text-[clamp(2.2rem,1.4rem+2.4vw,3.5rem)] text-white">
            Making property in Nigeria clearer, safer and <span className="text-gold-2 italic">simpler.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-white/80">
            We are a nationwide real estate marketplace and property agency. We help families buy homes and land, renters find good places to live, and owners sell or let their property with confidence.
          </p>
        </div>
      </section>

      {/* Story and numbers */}
      <section className="container-page grid gap-8 py-12 md:py-16 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="eyebrow">Our story</p>
          <h2 className="heading-xl mt-3 text-[clamp(1.9rem,1.3rem+1.6vw,2.6rem)] text-charcoal">
            Built to fix the trust gap in Nigerian real estate.
          </h2>
          <div className="mt-4 flex flex-col gap-3.5 text-[16px] leading-relaxed text-ink-2">
            <p>
              Buying land or a home in Nigeria often starts with the same questions: Is the title real? Is the price fair? Who can I trust to show me the property? Too many buyers hear a different answer from every agent.
            </p>
            <p>
              {'Emerald Acres was created to answer those questions in one place. Every listing shows the price in Naira, the location, the key specs and the title type before you even click. Vetted titles carry a gold Verified Title badge, and listings still under review tell you so.'}
            </p>
            <p>
              From Guzape in Abuja to Lekki in Lagos, from Enugu to Kano, our agents live in the communities they serve. They schedule your inspection, walk you through the documents and stay with you until the keys or the allocation letter are in your hand.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 self-start">
          {[
            { value: '37', label: 'States covered: all 36 states + FCT Abuja' },
            { value: '100%', label: 'Listings reviewed by our team before publishing' },
            { value: '1 day', label: 'Typical review time for a new listing submission' },
            { value: '₦', label: 'Every price shown in Nigerian Naira' },
          ].map((s) => (
            <div key={s.label} className="rounded-[22px] border border-charcoal/8 bg-surface p-6 shadow-card">
              <p className="font-display text-[38px] leading-none font-semibold text-brand">{s.value}</p>
              <p className="mt-2 text-[13.5px] leading-snug text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section aria-labelledby="values-title" className="container-page pb-4 md:pb-8">
        <SectionHeading
          eyebrow="What we stand for"
          title={<span id="values-title">Four promises to every client</span>}
          body="These promises guide every listing we publish and every inspection we arrange."
        />
        <ul className="grid gap-5 sm:grid-cols-2">
          {VALUES.map((v) => (
            <li key={v.title} className="rounded-[24px] border border-charcoal/8 bg-surface p-6 shadow-card transition-[box-shadow,transform,border-color] duration-[var(--duration-base)] hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-float md:p-7">
              <span className="round mb-4 inline-flex size-11 items-center justify-center rounded-full border border-gold/40 bg-gradient-to-b from-brand-soft to-white text-brand">
                <v.icon className="size-5" aria-hidden />
              </span>
              <h3 className="text-lg font-bold text-charcoal">{v.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{v.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Vetting */}
      <section aria-labelledby="vetting-title" className="container-page py-12 md:py-16">
        <div className="on-dark relative isolate overflow-hidden rounded-[28px] border border-gold/20 bg-gradient-to-br from-charcoal via-[#16222f] to-brand-deep p-6 text-white shadow-float md:p-11">
          <span aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-gold/20 blur-3xl" />
          <div className="relative max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-gold-3">
              <ScanSearch className="size-4" aria-hidden />
              Title verification
            </p>
            <h2 id="vetting-title" className="font-display mt-4 text-[clamp(1.9rem,1.3rem+1.7vw,2.6rem)] leading-tight font-semibold text-white">
              How we vet every title before it earns the gold badge.
            </h2>
          </div>
          <ol className="relative mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {VETTING.map((v) => (
              <li key={v.n} className="flex gap-4">
                <span className="round inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-gold-2 to-gold font-display text-base font-semibold text-charcoal shadow-[0_10px_20px_-12px_rgb(212_175_55/0.9)]">{v.n}</span>
                <div>
                  <h3 className="text-[16.5px] font-bold text-white">{v.title}</h3>
                  <p className="mt-1 text-[14.5px] leading-relaxed text-white/70">{v.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="relative mt-7 flex items-start gap-2 rounded-[14px] border border-gold/25 bg-gold/10 p-4 text-sm leading-relaxed text-gold-3">
            <BadgeCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
            A Verified Title badge means we have reviewed the documents provided. It is not a legal guarantee. Always inspect the original documents and take legal advice before payment.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page pb-4">
        <div className="relative flex flex-col items-center justify-between gap-5 overflow-hidden rounded-[28px] border border-gold/50 bg-gradient-to-br from-gold-2 via-gold to-[#c39f30] px-6 py-9 text-center shadow-[var(--shadow-gold)] md:flex-row md:text-left md:px-10">
          <div>
            <h2 className="font-display text-[clamp(1.6rem,1.2rem+1.2vw,2.2rem)] leading-tight font-semibold text-charcoal">Ready to find your place?</h2>
            <p className="mt-1.5 max-w-xl text-[15px] text-charcoal/75">
              Browse verified homes, land and rentals across Nigeria, or talk to our team about listing your own property.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            <ButtonLink to="/buy" variant="primary" iconRight={<ArrowRight className="size-4" aria-hidden />}>
              Browse properties
            </ButtonLink>
            <ButtonLink to="/list-property" variant="dark">
              List Your Property
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  )
}
