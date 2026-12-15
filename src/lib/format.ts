import type { Property } from '../data'

/** Nigerian Naira with no decimals: ₦450,000,000 */
export const naira = (n: number) => `₦${Math.round(n).toLocaleString('en-US')}`

/** Compact Naira for tight spots: ₦450M, ₦4.5M, ₦850K */
export function shortNaira(n: number) {
  if (n >= 1_000_000_000) return `₦${trim(n / 1_000_000_000)}B`
  if (n >= 1_000_000) return `₦${trim(n / 1_000_000)}M`
  if (n >= 1_000) return `₦${trim(n / 1_000)}K`
  return naira(n)
}

const trim = (v: number) => (Math.round(v * 10) / 10).toString()

export const priceLabel = (p: Pick<Property, 'price' | 'purpose'>) => (p.purpose === 'Rent' ? `${naira(p.price)}/year` : naira(p.price))

export const longDate = (iso: string) =>
  new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

/** yyyy-mm-dd for <input type="date"> min/max. */
export function isoDay(offsetDays = 0, from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offsetDays)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** wa.me link with a pre-filled message. */
export function whatsappUrl(number: string, message: string) {
  const digits = number.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export function siteOrigin() {
  return typeof window === 'undefined' ? '' : window.location.origin
}

export function propertyPath(slug: string) {
  return `/property/${slug}`
}

/** Pre-filled WhatsApp message with the property title and link. */
export function propertyWhatsappUrl(p: Property) {
  const link = `${siteOrigin()}${propertyPath(p.slug)}`
  const message = `Hello ${'Emerald Acres'}, I am interested in this property:\n${p.title} — ${priceLabel(p)}\n${p.neighborhood}, ${p.city}, ${p.state}\n${link}\nPlease share more details and available inspection times.`
  return whatsappUrl(p.agent.whatsapp, message)
}

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`

/** Payment plan estimate: balance spread evenly over the chosen months. */
export function paymentPlan(price: number, downPct: number, months: number) {
  const safeMonths = Math.max(1, Math.round(months))
  const safePct = Math.min(95, Math.max(0, downPct))
  const down = Math.round((price * safePct) / 100)
  const balance = price - down
  const monthly = Math.ceil(balance / safeMonths / 100) * 100
  const quarterly = monthly * 3
  return { down, balance, monthly, quarterly, months: safeMonths, downPct: safePct }
}
