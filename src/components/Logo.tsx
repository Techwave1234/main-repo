import type { MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import { SITE } from '../data'
import { unlockAdmin } from '../lib/admin'
import { cx } from '../lib/cx'

const LOGO_CLICK_WINDOW_MS = 2000
const LOGO_CLICK_TARGET = 5
let logoTaps: number[] = []

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cx('shrink-0', className)} aria-hidden>
      <defs>
        <linearGradient id="ea-mark-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0E8466" />
          <stop offset="0.55" stopColor="#064E3B" />
          <stop offset="1" stopColor="#032E23" />
        </linearGradient>
        <linearGradient id="ea-mark-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F2DC8C" />
          <stop offset="0.5" stopColor="#D4AF37" />
          <stop offset="1" stopColor="#B08D24" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#ea-mark-bg)" />
      <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="13.25" fill="none" stroke="url(#ea-mark-gold)" strokeOpacity="0.55" strokeWidth="1.2" />
      <path d="M11 24.5 24 12.5l13 12" fill="none" stroke="url(#ea-mark-gold)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.5 23v12.5h17V23" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M21.5 35.5V29h5v6.5" fill="none" stroke="url(#ea-mark-gold)" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  )
}

export function Logo({ tone = 'light', className, onClick }: { tone?: 'light' | 'dark'; className?: string; onClick?: () => void }) {
  const navigate = useNavigate()

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    const now = Date.now()
    logoTaps = [...logoTaps.filter((t) => now - t <= LOGO_CLICK_WINDOW_MS), now]
    if (logoTaps.length >= LOGO_CLICK_TARGET) {
      logoTaps = []
      e.preventDefault()
      onClick?.()
      unlockAdmin()
      navigate('/admin')
      return
    }
    onClick?.()
  }

  return (
    <Link
      to="/"
      onClick={handleClick}
      aria-label={`${SITE.name} — home`}
      className={cx('group inline-flex shrink-0 items-center gap-3', className)}
    >
      <LogoMark className="size-11 transition-transform duration-300 group-hover:scale-[1.04]" />
      <span className="flex flex-col leading-none">
        <span className={cx('font-display text-[23px] font-semibold tracking-[-0.015em]', tone === 'dark' ? 'text-white' : 'text-charcoal')}>
          Emerald<span className={tone === 'dark' ? 'text-gold-2 italic' : 'text-brand italic'}>Acres</span>
        </span>
        <span className={cx('mt-[5px] text-[8.5px] font-bold tracking-[0.3em] uppercase', tone === 'dark' ? 'text-gold-2/70' : 'text-gold-ink/80')}>
          Realty · Nigeria
        </span>
      </span>
    </Link>
  )
}
