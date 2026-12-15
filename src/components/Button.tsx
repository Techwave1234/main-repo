import { LoaderCircle } from 'lucide-react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'

import { cx } from '../lib/cx'

export type ButtonVariant = 'gold' | 'primary' | 'outline' | 'white' | 'whatsapp' | 'call' | 'ghost' | 'dark'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'round relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-sans transition-[background-color,color,border-color,transform,box-shadow,filter] duration-[var(--duration-fast)] ease-[var(--ease-out-soft)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45'

const variants: Record<ButtonVariant, string> = {
  gold: 'bg-gradient-to-b from-gold-2 to-gold font-bold text-charcoal shadow-[0_14px_26px_-14px_rgb(212_175_55/0.85),inset_0_1px_0_rgb(255_255_255/0.45)] hover:from-gold-3 hover:to-gold-2 hover:brightness-[1.03] active:from-gold active:to-[#c39f30]',
  primary:
    'bg-gradient-to-b from-brand-2 to-brand font-semibold text-white shadow-[0_14px_26px_-16px_rgb(6_78_59/0.85),inset_0_1px_0_rgb(255_255_255/0.12)] hover:from-brand-3 hover:to-brand-2',
  outline: 'border border-charcoal/15 bg-surface font-semibold text-charcoal shadow-[0_1px_2px_rgb(6_30_24/0.04)] hover:border-gold hover:bg-gold-soft/60 hover:text-charcoal',
  white: 'bg-surface font-semibold text-charcoal shadow-[var(--shadow-pill)] hover:bg-gold-soft',
  whatsapp:
    'bg-gradient-to-b from-[#17935a] to-[#0f7345] font-semibold text-white shadow-[0_12px_24px_-16px_rgb(15_115_69/0.85),inset_0_1px_0_rgb(255_255_255/0.14)] hover:from-[#1a9f63] hover:to-[#128c4a]',
  call: 'border border-brand/20 bg-surface font-semibold text-brand shadow-[0_1px_2px_rgb(6_30_24/0.04)] hover:border-brand hover:bg-brand hover:text-white',
  ghost: 'font-medium text-ink-2 hover:bg-charcoal/5 hover:text-charcoal',
  dark: 'bg-gradient-to-b from-[#2a3748] to-charcoal font-semibold text-white shadow-[0_12px_24px_-16px_rgb(15_23_42/0.8)] hover:from-[#334155] hover:to-[#1a2433]',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-[13.5px]',
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-[52px] px-7 text-base',
}

export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cx(base, variants[variant], sizes[size], className)
}

type Common = { variant?: ButtonVariant; size?: ButtonSize; icon?: ReactNode; iconRight?: ReactNode }

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : icon}
      <span>{children}</span>
      {!loading && iconRight}
    </button>
  )
}

export function ButtonLink({ variant = 'primary', size = 'md', icon, iconRight, className, children, ...rest }: Common & LinkProps) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      <span>{children}</span>
      {iconRight}
    </Link>
  )
}

/** External anchor styled as a button (WhatsApp, tel links). */
export function ButtonAnchor({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  className,
  children,
  ...rest
}: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      <span>{children}</span>
      {iconRight}
    </a>
  )
}
