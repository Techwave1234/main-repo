import {
  CITIES_BY_STATE,
  CONTACT_PREFERENCES,
  CONTACT_SUBJECTS,
  INSPECTION_TYPES,
  LAND_TYPES,
  LISTING_KINDS,
  PROPERTIES,
  PROPERTY_TYPES,
  STATES,
  TIME_SLOTS,
  TITLE_DOCUMENTS,
  TITLE_TYPES,
} from './data.js'

// Validation shared by the forms (instant feedback) and the Worker (the
// authority). Each validator returns a map of field -> message; empty = valid.

export type FieldErrors = Record<string, string>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[+()\d\s.-]{7,20}$/

export const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

function checkPerson(input: Record<string, unknown>, errors: FieldErrors, prefix = '') {
  const name = str(input[prefix + 'name'])
  const email = str(input[prefix + 'email'])
  const phone = str(input[prefix + 'phone'])
  if (name.length < 2) errors[prefix + 'name'] = 'Enter your full name.'
  else if (name.length > 120) errors[prefix + 'name'] = 'Keep your name under 120 characters.'
  if (!EMAIL.test(email)) errors[prefix + 'email'] = 'Enter a valid email address.'
  if (!PHONE.test(phone) || phone.replace(/\D/g, '').length < 7) errors[prefix + 'phone'] = 'Enter a valid phone number, for example 0801 234 5678.'
}

// ---------------------------------------------------------------------------
// Inspection booking

export function validateInspection(input: Record<string, unknown>, today = new Date()): FieldErrors {
  const errors: FieldErrors = {}
  if (!PROPERTIES.some((p) => p.slug === str(input.property))) errors.property = 'Choose a property to inspect.'
  if (!INSPECTION_TYPES.some((t) => t.value === str(input.type))) errors.type = 'Choose an inspection type.'
  const date = str(input.date)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.date = 'Choose a preferred date.'
  } else {
    const d = new Date(date + 'T12:00:00')
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
    const last = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 120)
    if (Number.isNaN(d.getTime()) || d < start) errors.date = 'Choose a date from tomorrow onwards.'
    else if (d > last) errors.date = 'Inspections can be booked up to four months ahead.'
  }
  if (!TIME_SLOTS.includes(str(input.time) as (typeof TIME_SLOTS)[number])) errors.time = 'Choose a time slot.'
  checkPerson(input, errors)
  if (str(input.notes).length > 500) errors.notes = 'Keep notes under 500 characters.'
  return errors
}

// ---------------------------------------------------------------------------
// Landlord portal: list your property

export const LISTING_STEPS = ['Property', 'Location & title', 'Photos & details', 'Contact'] as const

export type ListingDraft = {
  listingKind: string
  propertyType: string
  bedrooms: string
  bathrooms: string
  sqm: string
  price: string
  state: string
  city: string
  neighborhood: string
  titleType: string
  documents: string[]
  description: string
  photos: { name: string; size: number }[]
  ownerName: string
  ownerPhone: string
  ownerEmail: string
  contactPreference: string
  consent: boolean
}

export const EMPTY_LISTING: ListingDraft = {
  listingKind: '',
  propertyType: '',
  bedrooms: '',
  bathrooms: '',
  sqm: '',
  price: '',
  state: '',
  city: '',
  neighborhood: '',
  titleType: '',
  documents: [],
  description: '',
  photos: [],
  ownerName: '',
  ownerPhone: '',
  ownerEmail: '',
  contactPreference: 'WhatsApp',
  consent: false,
}

const wholeNumber = (raw: string) => {
  if (!/^\d+$/.test(raw)) return NaN
  return Number(raw)
}

const isLand = (propertyType: string) => LAND_TYPES.includes(propertyType as (typeof LAND_TYPES)[number])

export function validateListingStep(step: number, input: Record<string, unknown>): FieldErrors {
  const errors: FieldErrors = {}
  const kind = str(input.listingKind)
  const type = str(input.propertyType)

  if (step === 0) {
    if (!LISTING_KINDS.some((k) => k.value === kind)) errors.listingKind = 'Choose what you want to do.'
    const typeValid = PROPERTY_TYPES.includes(type as (typeof PROPERTY_TYPES)[number])
    if (!typeValid) errors.propertyType = 'Choose the property type.'
    else if (kind === 'sale-land' && !isLand(type)) errors.propertyType = 'For land, choose Dry Land or Estate Plot.'
    else if (kind === 'sale-house' && isLand(type)) errors.propertyType = 'For a house, choose Duplex, Bungalow, Flat or Commercial.'
    else if (kind === 'rent' && isLand(type)) errors.propertyType = 'Land cannot be listed for rent. Choose another type.'

    const needsRooms = typeValid && !isLand(type) && type !== 'Commercial'
    const beds = str(input.bedrooms)
    const baths = str(input.bathrooms)
    if (needsRooms) {
      const b = wholeNumber(beds)
      if (beds === '' || !Number.isInteger(b) || b < 1 || b > 20) errors.bedrooms = 'Enter the number of bedrooms (1 to 20).'
      const ba = wholeNumber(baths)
      if (baths === '' || !Number.isInteger(ba) || ba < 1 || ba > 20) errors.bathrooms = 'Enter the number of bathrooms (1 to 20).'
    } else {
      if (beds !== '' && !(Number.isInteger(wholeNumber(beds)) && wholeNumber(beds) <= 20)) errors.bedrooms = 'Enter a whole number from 0 to 20.'
      if (baths !== '' && !(Number.isInteger(wholeNumber(baths)) && wholeNumber(baths) <= 20)) errors.bathrooms = 'Enter a whole number from 0 to 20.'
    }
    const sqm = wholeNumber(str(input.sqm))
    if (!Number.isFinite(sqm) || sqm < 50 || sqm > 200_000) errors.sqm = 'Enter the size in sqm (50 to 200,000).'
    const price = wholeNumber(str(input.price))
    if (!Number.isFinite(price) || price < 100_000 || price > 50_000_000_000) errors.price = 'Enter an asking price from ₦100,000 to ₦50 billion.'
  }

  if (step === 1) {
    const state = str(input.state)
    const city = str(input.city)
    if (!STATES.includes(state)) errors.state = 'Choose the state.'
    else if (!(CITIES_BY_STATE[state] ?? []).includes(city)) errors.city = 'Choose the city or town.'
    const hood = str(input.neighborhood)
    if (hood.length < 3) errors.neighborhood = 'Enter the neighbourhood or street.'
    else if (hood.length > 120) errors.neighborhood = 'Keep the area under 120 characters.'
    if (!TITLE_TYPES.includes(str(input.titleType) as (typeof TITLE_TYPES)[number])) errors.titleType = 'Choose the land title status.'
    const docs = Array.isArray(input.documents) ? input.documents.map(String) : []
    if (!docs.length) errors.documents = 'Select at least one title document you have.'
    else if (docs.some((d) => !TITLE_DOCUMENTS.includes(d as (typeof TITLE_DOCUMENTS)[number]))) errors.documents = 'Choose documents from the list.'
  }

  if (step === 2) {
    const photos = Array.isArray(input.photos) ? input.photos : []
    if (photos.length < 2) errors.photos = 'Upload at least 2 photos.'
    else if (photos.length > 8) errors.photos = 'Upload a maximum of 8 photos.'
    const description = str(input.description)
    if (description.length < 30) errors.description = 'Write at least 30 characters about the property.'
    else if (description.length > 1200) errors.description = 'Keep the description under 1,200 characters.'
  }

  if (step === 3) {
    if (str(input.ownerName).length < 2) errors.ownerName = 'Enter your full name.'
    else if (str(input.ownerName).length > 120) errors.ownerName = 'Keep your name under 120 characters.'
    if (!PHONE.test(str(input.ownerPhone)) || str(input.ownerPhone).replace(/\D/g, '').length < 7) errors.ownerPhone = 'Enter a valid phone number, for example 0801 234 5678.'
    if (!EMAIL.test(str(input.ownerEmail))) errors.ownerEmail = 'Enter a valid email address.'
    if (!CONTACT_PREFERENCES.includes(str(input.contactPreference) as (typeof CONTACT_PREFERENCES)[number])) errors.contactPreference = 'Choose how we should contact you.'
    if (input.consent !== true) errors.consent = 'Confirm that you own the property or are authorised to list it.'
  }

  return errors
}

export function validateListing(input: Record<string, unknown>): FieldErrors {
  const errors: FieldErrors = {}
  for (let step = 0; step < LISTING_STEPS.length; step++) Object.assign(errors, validateListingStep(step, input))
  return errors
}

// ---------------------------------------------------------------------------
// Contact form

export const validateContact = (input: Record<string, unknown>): FieldErrors => {
  const errors: FieldErrors = {}
  checkPerson(input, errors)
  if (!CONTACT_SUBJECTS.includes(str(input.subject) as (typeof CONTACT_SUBJECTS)[number])) errors.subject = 'Choose a subject.'
  const message = str(input.message)
  if (message.length < 10) errors.message = 'Tell us a little more (at least 10 characters).'
  else if (message.length > 1000) errors.message = 'Keep your message under 1,000 characters.'
  return errors
}
