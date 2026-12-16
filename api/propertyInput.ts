import {
  AGENTS,
  CITIES_BY_STATE,
  LAND_TYPES,
  PROPERTY_TYPES,
  PURPOSES,
  STATES,
  TITLE_TYPES,
  type Agent,
  type Property,
} from './data.js'

export type PropertyFields = Omit<Property, 'slug'>
export type PropertyFieldErrors = Record<string, string>

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const num = (v: unknown) => {
  if (typeof v === 'number') return v
  if (typeof v === 'string' && v.trim() !== '') return Number(v)
  return NaN
}
const flag = (v: unknown) => v === true || v === 'true' || v === 1 || v === '1'
const lines = (v: unknown) => {
  if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean)
  if (typeof v === 'string') {
    return v
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean)
  }
  return []
}
const oneOf = (list: readonly string[], value: string) => list.includes(value)

export function validatePropertyFields(input: Record<string, unknown>): {
  errors: PropertyFieldErrors
  fields?: PropertyFields
} {
  const errors: PropertyFieldErrors = {}

  const title = str(input.title)
  if (title.length < 3) errors.title = 'Enter a listing title (at least 3 characters).'
  else if (title.length > 140) errors.title = 'Keep the title under 140 characters.'

  const purpose = str(input.purpose)
  const purposeOk = oneOf(PURPOSES, purpose)
  if (!purposeOk) errors.purpose = 'Choose a purpose.'

  const type = str(input.type)
  const typeOk = oneOf(PROPERTY_TYPES, type)
  const isLand = typeOk && LAND_TYPES.includes(type as (typeof LAND_TYPES)[number])
  if (!typeOk) errors.type = 'Choose a property type.'
  else if (purposeOk) {
    if (purpose === 'Buy Land' && !isLand) errors.type = 'For Buy Land, choose Dry Land or Estate Plot.'
    else if (purpose !== 'Buy Land' && isLand) errors.type = 'Land types can only be used with Buy Land.'
  }

  const state = str(input.state)
  const city = str(input.city)
  if (!oneOf(STATES, state)) errors.state = 'Choose the state.'
  else if (!(CITIES_BY_STATE[state] ?? []).includes(city)) errors.city = 'Choose the city or town.'

  const neighborhood = str(input.neighborhood)
  if (neighborhood.length < 2) errors.neighborhood = 'Enter the neighbourhood or street.'
  else if (neighborhood.length > 120) errors.neighborhood = 'Keep the neighbourhood under 120 characters.'

  const price = num(input.price)
  if (!Number.isFinite(price) || !Number.isInteger(price) || price < 100_000 || price > 50_000_000_000) {
    errors.price = 'Enter a whole Naira amount from 100,000 to 50 billion.'
  }

  const beds = num(input.beds)
  const baths = num(input.baths)
  if (!Number.isInteger(beds) || beds < 0 || beds > 20) errors.beds = 'Enter bedrooms from 0 to 20.'
  else if (isLand && beds !== 0) errors.beds = 'Land listings must have 0 bedrooms.'
  if (!Number.isInteger(baths) || baths < 0 || baths > 20) errors.baths = 'Enter bathrooms from 0 to 20.'
  else if (isLand && baths !== 0) errors.baths = 'Land listings must have 0 bathrooms.'

  const sqm = num(input.sqm)
  if (!Number.isInteger(sqm) || sqm < 50 || sqm > 200_000) {
    errors.sqm = 'Enter the land size in sqm (50 to 200,000).'
  }

  const titleType = str(input.titleType)
  if (!oneOf(TITLE_TYPES, titleType)) errors.titleType = 'Choose the title document.'

  const images = lines(input.images)
  if (!images.length) errors.images = 'Add at least one photo path or link.'
  else if (images.length > 8) errors.images = 'Add a maximum of 8 photos.'
  else if (images.some((src) => src.length > 500 || !/^(https?:\/\/|\/)[^\s]+$/i.test(src))) {
    errors.images = 'Each photo must start with / or http(s)://. Put one per line.'
  }

  const summary = str(input.summary)
  if (summary.length < 10) errors.summary = 'Write a short summary (at least 10 characters).'
  else if (summary.length > 400) errors.summary = 'Keep the summary under 400 characters.'

  const description = lines(input.description)
  if (!description.length) errors.description = 'Add at least one description paragraph.'
  else if (description.length > 12) errors.description = 'Use a maximum of 12 paragraphs.'
  else if (description.some((p) => p.length > 2000)) errors.description = 'Keep each paragraph under 2,000 characters.'

  const features = lines(input.features)
  if (!features.length) errors.features = 'Add at least one feature.'
  else if (features.length > 20) errors.features = 'Add a maximum of 20 features.'
  else if (features.some((f) => f.length < 2 || f.length > 120)) {
    errors.features = 'Each feature must be 2 to 120 characters.'
  }

  const highlights = lines(input.highlights)
  if (!highlights.length) errors.highlights = 'Add at least one neighbourhood highlight.'
  else if (highlights.length > 12) errors.highlights = 'Add a maximum of 12 highlights.'
  else if (highlights.some((h) => h.length < 2 || h.length > 180)) {
    errors.highlights = 'Each highlight must be 2 to 180 characters.'
  }

  const mapLat = num(input.mapLat)
  const mapLng = num(input.mapLng)
  if (!Number.isFinite(mapLat) || mapLat < -90 || mapLat > 90) errors.mapLat = 'Enter a latitude from -90 to 90.'
  if (!Number.isFinite(mapLng) || mapLng < -180 || mapLng > 180) errors.mapLng = 'Enter a longitude from -180 to 180.'

  const agentKey = str(input.agentKey)
  const agent = AGENTS[agentKey] as Agent | undefined
  if (!agent) errors.agentKey = 'Choose an agent.'

  const listed = str(input.listed)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(listed) || Number.isNaN(new Date(`${listed}T12:00:00`).getTime())) {
    errors.listed = 'Choose the listing date.'
  }

  if (Object.keys(errors).length > 0 || !agent) return { errors }

  return {
    errors,
    fields: {
      title,
      purpose: purpose as Property['purpose'],
      type: type as Property['type'],
      state,
      city,
      neighborhood,
      price,
      beds,
      baths,
      sqm,
      titleType: titleType as Property['titleType'],
      verified: flag(input.verified),
      featured: flag(input.featured),
      images,
      summary,
      description,
      features,
      highlights,
      map: { lat: mapLat, lng: mapLng },
      agent,
      listed,
    },
  }
}
