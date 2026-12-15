import { Compass } from 'lucide-react'

import { ButtonLink } from '../components/Button'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <section className="container-page flex flex-col items-center py-20 text-center md:py-28">
      <span className="round mb-5 inline-flex size-16 items-center justify-center rounded-full border border-gold/40 bg-gradient-to-b from-brand-soft to-white text-brand shadow-card">
        <Compass className="size-7" aria-hidden />
      </span>
      <p className="eyebrow">Error 404</p>
      <h1 className="heading-xl mt-3 text-[clamp(2.2rem,1.5rem+2.4vw,3.4rem)] text-charcoal">
        This address <span className="text-brand italic">doesn’t exist.</span>
      </h1>
      <p className="mt-3 max-w-md text-[16.5px] text-muted">
        The page you wanted has moved or never existed. Head back home or browse our listings.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        <ButtonLink to="/" variant="primary">
          Back to home
        </ButtonLink>
        <ButtonLink to="/buy" variant="outline">
          Buy houses & land
        </ButtonLink>
        <ButtonLink to="/rent" variant="outline">
          Rent a home
        </ButtonLink>
      </div>
    </section>
  )
}
