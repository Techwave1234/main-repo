import { Calculator, Wallet } from 'lucide-react'
import { useId, useState } from 'react'

import type { Property } from '../data'
import { naira, paymentPlan } from '../lib/format'

/** Installment / payment plan calculator embedded on every listing page. */
export function PaymentCalculator({ property }: { property: Property }) {
  const [downPct, setDownPct] = useState(20)
  const [months, setMonths] = useState(12)
  const baseId = useId()
  const isRent = property.purpose === 'Rent'
  const plan = paymentPlan(property.price, downPct, months)

  return (
    <section aria-labelledby={`${baseId}-title`} className="overflow-hidden rounded-[26px] border border-charcoal/8 bg-surface shadow-card">
      <div className="on-dark relative overflow-hidden bg-gradient-to-br from-brand-2 via-brand to-brand-deep p-6 text-white md:p-7">
        <span aria-hidden className="pointer-events-none absolute -top-20 -right-12 size-56 rounded-full bg-gold/20 blur-3xl" />
        <div className="relative flex items-start gap-4">
          <span className="round inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-white/8 text-gold-2">
            <Calculator className="size-5" aria-hidden />
          </span>
          <div>
            <h2 id={`${baseId}-title`} className="font-display text-[26px] leading-tight font-semibold text-white">
              Installment / Payment Plan Calculator
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-white/70">
              {isRent
                ? 'Adjust the upfront payment and the period to see monthly and quarterly estimates for the annual rent.'
                : 'Adjust your down payment and payment period to see monthly and quarterly estimates.'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-7 p-6 md:grid-cols-[1fr_1fr] md:p-8">
        <div className="flex flex-col gap-7">
          <div>
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <label htmlFor={`${baseId}-down`} className="text-sm font-semibold text-ink-2">
                {isRent ? 'Upfront payment' : 'Down payment'}
              </label>
              <span className="round inline-flex h-8 items-center rounded-full border border-gold/40 bg-gold-soft px-3 text-[13px] font-bold text-gold-ink tabular">
                {downPct}% · {naira(plan.down)}
              </span>
            </div>
            <input
              id={`${baseId}-down`}
              type="range"
              min={10}
              max={80}
              step={5}
              value={downPct}
              onChange={(e) => setDownPct(Number(e.target.value))}
              className="h-2 w-full cursor-pointer"
              aria-valuetext={`${downPct} percent, ${naira(plan.down)}`}
            />
            <div className="mt-1.5 flex justify-between text-[11px] font-semibold tracking-wide text-muted">
              <span>10%</span>
              <span>80%</span>
            </div>
          </div>

          <div>
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <label htmlFor={`${baseId}-months`} className="text-sm font-semibold text-ink-2">
                Payment period
              </label>
              <span className="round inline-flex h-8 items-center rounded-full border border-brand/15 bg-brand-soft px-3 text-[13px] font-bold text-brand tabular">
                {months} {months === 1 ? 'month' : 'months'}
              </span>
            </div>
            <input
              id={`${baseId}-months`}
              type="range"
              min={3}
              max={36}
              step={1}
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="h-2 w-full cursor-pointer"
              aria-valuetext={`${months} months`}
            />
            <div className="mt-1.5 flex justify-between text-[11px] font-semibold tracking-wide text-muted">
              <span>3 months</span>
              <span>36 months</span>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-[16px] border border-charcoal/6 bg-canvas p-4">
              <dt className="text-[11px] font-bold tracking-[0.1em] text-muted uppercase">{isRent ? 'Annual rent' : 'Asking price'}</dt>
              <dd className="mt-1 font-display text-lg font-semibold text-charcoal tabular">{naira(property.price)}</dd>
            </div>
            <div className="rounded-[16px] border border-charcoal/6 bg-canvas p-4">
              <dt className="text-[11px] font-bold tracking-[0.1em] text-muted uppercase">Amount to spread</dt>
              <dd className="mt-1 font-display text-lg font-semibold text-charcoal tabular">{naira(plan.balance)}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-3.5">
          <div className="relative overflow-hidden rounded-[20px] border border-gold/40 bg-gradient-to-br from-gold-soft via-[#fdf9ee] to-ivory p-5">
            <p className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.16em] text-gold-ink uppercase">
              <Wallet className="size-4" aria-hidden />
              Upfront payment
            </p>
            <p className="mt-2 font-display text-[34px] leading-none font-semibold tracking-[-0.02em] text-charcoal tabular">{naira(plan.down)}</p>
            <p className="mt-2 text-xs text-ink-2/75">
              {downPct}% of the {isRent ? 'annual rent' : 'asking price'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="on-dark relative overflow-hidden rounded-[20px] bg-gradient-to-br from-brand-2 to-brand-deep p-4 text-white shadow-[0_18px_36px_-24px_rgb(6_78_59/0.9)]">
              <p className="text-[10.5px] font-bold tracking-[0.14em] text-gold-2 uppercase">Monthly estimate</p>
              <p className="mt-1.5 font-display text-[26px] leading-none font-semibold tabular">{naira(plan.monthly)}</p>
              <p className="mt-1.5 text-[11px] text-white/60">per month</p>
            </div>
            <div className="rounded-[20px] border border-charcoal/8 bg-surface p-4 shadow-card">
              <p className="text-[10.5px] font-bold tracking-[0.14em] text-muted uppercase">Quarterly estimate</p>
              <p className="mt-1.5 font-display text-[26px] leading-none font-semibold text-charcoal tabular">{naira(plan.quarterly)}</p>
              <p className="mt-1.5 text-[11px] text-muted">every 3 months</p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-muted">
            Estimate only. No interest is added here. Final payment terms and any fees are agreed with the agent and stated in your written agreement before you pay.
          </p>
        </div>
      </div>
    </section>
  )
}
