import { BadgeCheck, Check } from 'lucide-react'
import type { ReactNode } from 'react'

import { cx } from '../lib/cx'

export type BadgeTone = 'neutral' | 'brand' | 'gold' | 'charcoal' | 'success' | 'danger'

export function Badge({ tone = 'neutral', children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'round inline-flex h-7 items-center gap-1 rounded-full px-3 text-xs font-bold whitespace-nowrap',
        tone === 'neutral' && 'border border-charcoal/8 bg-canvas text-ink-2',
        tone === 'brand' && 'bg-brand text-white',
        tone === 'gold' && 'bg-gradient-to-b from-gold-2 to-gold text-charcoal',
        tone === 'charcoal' && 'bg-charcoal text-white',
        tone === 'success' && 'bg-success-soft text-success',
        tone === 'danger' && 'bg-danger-soft text-danger',
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Gold trust badge for a title we have vetted. */
export function VerifiedBadge({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span
      className={cx(
        'round inline-flex h-7 items-center gap-1 rounded-full border border-white/40 bg-gradient-to-b from-gold-2 to-gold text-xs font-bold whitespace-nowrap text-charcoal shadow-[0_8px_18px_-10px_rgb(212_175_55/0.95),inset_0_1px_0_rgb(255_255_255/0.5)]',
        compact ? 'px-2' : 'px-2.5',
        className,
      )}
      title="This title has been checked by our documentation team"
    >
      <BadgeCheck className="size-4" aria-hidden />
      <span>Verified Title</span>
    </span>
  )
}

/** Toggleable filter pill. */
export function Chip({
  selected,
  children,
  className,
  ...rest
}: { selected?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cx(
        'round inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-[background-color,color,box-shadow] duration-[var(--duration-fast)] disabled:pointer-events-none disabled:opacity-45',
        selected
          ? 'bg-gradient-to-b from-brand-2 to-brand text-white shadow-[0_10px_20px_-14px_rgb(6_78_59/0.9)]'
          : 'border border-charcoal/8 bg-surface text-ink-2 hover:border-gold/50 hover:bg-gold-soft/50 hover:text-charcoal',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

/** Numbered progress for multi-step flows. */
export function Steps({ steps, current }: { steps: readonly string[]; current: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-3" aria-label="Progress">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2" aria-current={i === current ? 'step' : undefined}>
          <span
            className={cx(
              'round inline-flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
              i < current
                ? 'bg-brand text-white'
                : i === current
                  ? 'bg-gradient-to-b from-gold-2 to-gold text-charcoal shadow-[0_8px_16px_-8px_rgb(212_175_55/0.9)]'
                  : 'bg-canvas-2 text-muted',
            )}
          >
            {i < current ? <Check className="size-4" aria-hidden /> : i + 1}
          </span>
          <span className={cx('text-sm font-semibold', i === current ? 'text-charcoal' : 'text-muted', 'hidden sm:inline')}>{s}</span>
          {i < steps.length - 1 && <span className="mx-1 hidden h-px w-5 bg-line-strong sm:inline" aria-hidden />}
        </li>
      ))}
    </ol>
  )
}

/** Section heading used across the site. */
export function SectionHeading({
  eyebrow,
  title,
  body,
  action,
  className,
  align = 'left',
}: {
  eyebrow?: string
  title: ReactNode
  body?: ReactNode
  action?: ReactNode
  className?: string
  align?: 'left' | 'center'
}) {
  return (
    <div
      className={cx(
        'mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between',
        align === 'center' && 'md:flex-col md:items-center md:text-center',
        className,
      )}
    >
      <div className={cx('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="heading-xl text-[clamp(2rem,1.35rem+1.8vw,3rem)] text-charcoal">{title}</h2>
        {body && <p className="mt-3.5 text-[16.5px] leading-relaxed text-ink-2/80">{body}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2.5">{action}</div>}
    </div>
  )
}
