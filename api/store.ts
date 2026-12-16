import type { Agent, Property, PropertyType, Purpose, TitleType } from './data.js'
import { readEnv, type EnvContext } from './env.js'

export type AdminProperty = Property & { hidden: boolean }
export type PropertyFields = Omit<Property, 'slug'>

type StoredProperty = {
  title: string
  purpose: Purpose
  type: PropertyType
  state: string
  city: string
  neighborhood: string
  price: number
  beds: number
  baths: number
  sqm: number
  titleType: TitleType
  verified: boolean
  featured: boolean
  hidden: boolean
  images: string[]
  summary: string
  description: string[]
  features: string[]
  highlights: string[]
  map: { lat: number; lng: number }
  agent: Agent
  listed: string
  sortOrder: number
  createdAt: string
  updatedAt: string
}

const COLLECTIONS = {
  properties: 'emerald_acres_properties',
  sessions: 'emerald_acres_admin_sessions',
  loginLimits: 'emerald_acres_admin_login_limits',
}

type FirebaseConfig = {
  projectId: string
  clientEmail: string
  privateKey: string
  databaseId: string
}

type TokenCache = { token: string; expiresAt: number }
const tokenCache = new Map<string, TokenCache>()

function firebaseConfig(c: EnvContext): FirebaseConfig | null {
  const projectId = readEnv(c, 'FIREBASE_PROJECT_ID')
  const clientEmail = readEnv(c, 'FIREBASE_CLIENT_EMAIL')
  const privateKey = readEnv(c, 'FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n')
  const databaseId = readEnv(c, 'FIREBASE_DATABASE_ID') || '(default)'
  if (!projectId || !clientEmail || !privateKey) return null
  return { projectId, clientEmail, privateKey, databaseId }
}

export function storageConfigured(c: EnvContext) {
  return Boolean(firebaseConfig(c))
}

function baseUrl(cfg: FirebaseConfig) {
  return `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.databaseId}/documents`
}

function pemToArrayBuffer(pem: string) {
  const base64 = pem.replace(/-----BEGIN PRIVATE KEY-----/g, '').replace(/-----END PRIVATE KEY-----/g, '').replace(/\s/g, '')
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes.buffer
}

function base64UrlEncode(input: Uint8Array) {
  let binary = ''
  for (let i = 0; i < input.length; i++) binary += String.fromCharCode(input[i])
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

async function signJwt(clientEmail: string, privateKey: string) {
  const now = Math.floor(Date.now() / 1000)
  const header = { alg: 'RS256', typ: 'JWT' }
  const payload = {
    iss: clientEmail,
    sub: clientEmail,
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
    scope: 'https://www.googleapis.com/auth/datastore',
  }
  const encoder = new TextEncoder()
  const headerB64 = base64UrlEncode(encoder.encode(JSON.stringify(header)))
  const payloadB64 = base64UrlEncode(encoder.encode(JSON.stringify(payload)))
  const data = `${headerB64}.${payloadB64}`
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToArrayBuffer(privateKey),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, encoder.encode(data))
  return `${data}.${base64UrlEncode(new Uint8Array(signature))}`
}

async function getAccessToken(cfg: FirebaseConfig) {
  const cached = tokenCache.get(cfg.clientEmail)
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token

  const jwt = await signJwt(cfg.clientEmail, cfg.privateKey)
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
    cache: 'no-store',
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Firebase auth ${res.status}: ${text.slice(0, 300)}`)
  }
  const data = (await res.json()) as { access_token?: string; expires_in?: number }
  if (!data.access_token) throw new Error('Firebase auth did not return an access token')
  const expiresIn = Number(data.expires_in) || 3600
  tokenCache.set(cfg.clientEmail, {
    token: data.access_token,
    expiresAt: Date.now() + expiresIn * 1000,
  })
  return data.access_token
}

function toFirestoreValue(value: unknown): Record<string, unknown> {
  if (value === null || value === undefined) return { nullValue: null }
  if (typeof value === 'boolean') return { booleanValue: value }
  if (typeof value === 'number') {
    if (Number.isInteger(value)) return { integerValue: String(value) }
    return { doubleValue: value }
  }
  if (typeof value === 'string') return { stringValue: value }
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFirestoreValue) } }
  if (typeof value === 'object') {
    const fields: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      fields[key] = toFirestoreValue(item)
    }
    return { mapValue: { fields } }
  }
  return { nullValue: null }
}

function fromFirestoreValue(value: unknown): unknown {
  if (!value || typeof value !== 'object') return null
  const v = value as Record<string, unknown>
  if ('stringValue' in v) return v.stringValue
  if ('integerValue' in v) return Number(v.integerValue)
  if ('doubleValue' in v) return v.doubleValue
  if ('booleanValue' in v) return v.booleanValue
  if ('nullValue' in v) return null
  if ('timestampValue' in v) return v.timestampValue
  if ('arrayValue' in v) {
    const arrayValue = v.arrayValue as { values?: unknown[] } | undefined
    return (arrayValue?.values || []).map(fromFirestoreValue)
  }
  if ('mapValue' in v) {
    const mapValue = v.mapValue as { fields?: Record<string, unknown> } | undefined
    const fields = mapValue?.fields || {}
    const result: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(fields)) result[key] = fromFirestoreValue(item)
    return result
  }
  return null
}

function toFirestoreFields(value: Record<string, unknown>) {
  const fields: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(value)) fields[key] = toFirestoreValue(item)
  return fields
}

function fromFirestoreFields(fields: Record<string, unknown> | undefined) {
  const result: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(fields || {})) result[key] = fromFirestoreValue(item)
  return result
}

async function firestoreFetch(c: EnvContext, path: string, init?: RequestInit) {
  const cfg = firebaseConfig(c)
  if (!cfg) throw new Error('Firebase storage is not configured')
  const token = await getAccessToken(cfg)
  const res = await fetch(`${baseUrl(cfg)}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init?.headers as Record<string, string> | undefined),
    },
    cache: 'no-store',
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Firebase ${res.status}: ${text.slice(0, 300)}`)
  }
  if (res.status === 204) return undefined
  const text = await res.text()
  return text ? JSON.parse(text) : undefined
}

function docIdFromName(name: string) {
  const part = name.split('/').pop() || ''
  try {
    return decodeURIComponent(part)
  } catch {
    return part
  }
}

function slugify(title: string) {
  const base = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
  return base || 'listing'
}

function fieldsToStored(fields: PropertyFields) {
  return {
    title: fields.title,
    purpose: fields.purpose,
    type: fields.type,
    state: fields.state,
    city: fields.city,
    neighborhood: fields.neighborhood,
    price: fields.price,
    beds: fields.beds,
    baths: fields.baths,
    sqm: fields.sqm,
    titleType: fields.titleType,
    verified: fields.verified,
    featured: Boolean(fields.featured),
    images: fields.images,
    summary: fields.summary,
    description: fields.description,
    features: fields.features,
    highlights: fields.highlights,
    map: fields.map,
    agent: fields.agent,
    listed: fields.listed,
  }
}

function storedToProperty(slug: string, stored: Record<string, unknown>): Property {
  return {
    slug,
    title: String(stored.title ?? ''),
    purpose: stored.purpose as Purpose,
    type: stored.type as PropertyType,
    state: String(stored.state ?? ''),
    city: String(stored.city ?? ''),
    neighborhood: String(stored.neighborhood ?? ''),
    price: Number(stored.price ?? 0),
    beds: Number(stored.beds ?? 0),
    baths: Number(stored.baths ?? 0),
    sqm: Number(stored.sqm ?? 0),
    titleType: stored.titleType as TitleType,
    verified: Boolean(stored.verified),
    featured: Boolean(stored.featured),
    images: Array.isArray(stored.images) ? (stored.images as string[]) : [],
    summary: String(stored.summary ?? ''),
    description: Array.isArray(stored.description) ? (stored.description as string[]) : [],
    features: Array.isArray(stored.features) ? (stored.features as string[]) : [],
    highlights: Array.isArray(stored.highlights) ? (stored.highlights as string[]) : [],
    map: (stored.map as { lat: number; lng: number }) ?? { lat: 9.0765, lng: 7.4898 },
    agent: stored.agent as Agent,
    listed: String(stored.listed ?? ''),
  }
}

function storedToAdminProperty(slug: string, stored: Record<string, unknown>): AdminProperty & { sortOrder: number } {
  return {
    ...storedToProperty(slug, stored),
    hidden: Boolean(stored.hidden),
    sortOrder: Number(stored.sortOrder ?? 0),
  }
}

function docToAdminProperty(doc: { name: string; fields?: Record<string, unknown> }) {
  const slug = docIdFromName(doc.name)
  const stored = fromFirestoreFields(doc.fields)
  return storedToAdminProperty(slug, stored)
}

async function listPropertyDocs(c: EnvContext) {
  const res = await firestoreFetch(c, `/${COLLECTIONS.properties}?pageSize=300`) as { documents?: any[] } | undefined
  return Array.isArray(res?.documents) ? res.documents : []
}

async function getPropertyDoc(c: EnvContext, slug: string) {
  try {
    return await firestoreFetch(c, `/${COLLECTIONS.properties}/${encodeURIComponent(slug)}`) as { name: string; fields?: Record<string, unknown> }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Firebase 404')) return null
    throw error
  }
}

export async function listProperties(c: EnvContext): Promise<Property[]> {
  const docs = await listPropertyDocs(c)
  const properties = docs
    .map(docToAdminProperty)
    .filter((property) => !property.hidden)
    .sort((a, b) => {
      const diff = a.sortOrder - b.sortOrder
      if (diff !== 0) return diff
      return String(a.listed).localeCompare(String(b.listed))
    })
  return properties.map(({ hidden, sortOrder, ...property }) => property)
}

export async function listAdminProperties(c: EnvContext): Promise<AdminProperty[]> {
  const docs = await listPropertyDocs(c)
  const properties = docs
    .map(docToAdminProperty)
    .sort((a, b) => {
      const diff = a.sortOrder - b.sortOrder
      if (diff !== 0) return diff
      return String(a.listed).localeCompare(String(b.listed))
    })
  return properties.map(({ sortOrder, ...property }) => property)
}

export async function createProperty(c: EnvContext, fields: PropertyFields): Promise<AdminProperty> {
  const docs = await listPropertyDocs(c)
  const existing = new Set(docs.map((doc) => docIdFromName(doc.name)))
  const base = slugify(fields.title)
  let slug = base
  let suffix = 2
  while (existing.has(slug)) slug = `${base.slice(0, 75)}-${suffix++}`

  const sortOrders = docs.map((doc) => Number(fromFirestoreFields(doc.fields).sortOrder ?? 0))
  const sortOrder = sortOrders.length ? Math.max(...sortOrders) + 1 : 0
  const now = new Date().toISOString()
  const stored: StoredProperty = {
    ...fieldsToStored(fields),
    hidden: false,
    sortOrder,
    createdAt: now,
    updatedAt: now,
  }
  await firestoreFetch(c, `/${COLLECTIONS.properties}/${encodeURIComponent(slug)}`, {
    method: 'PATCH',
    body: JSON.stringify({ fields: toFirestoreFields(stored as unknown as Record<string, unknown>) }),
  })
  return storedToAdminProperty(slug, stored as unknown as Record<string, unknown>)
}

export async function updateProperty(c: EnvContext, slug: string, fields: PropertyFields): Promise<AdminProperty | null> {
  const existingDoc = await getPropertyDoc(c, slug)
  if (!existingDoc) return null
  const existing = fromFirestoreFields(existingDoc.fields)
  const now = new Date().toISOString()
  const stored: StoredProperty = {
    ...fieldsToStored(fields),
    hidden: Boolean(existing.hidden),
    sortOrder: Number(existing.sortOrder ?? 0),
    createdAt: String(existing.createdAt ?? now),
    updatedAt: now,
  }
  await firestoreFetch(c, `/${COLLECTIONS.properties}/${encodeURIComponent(slug)}`, {
    method: 'PATCH',
    body: JSON.stringify({ fields: toFirestoreFields(stored as unknown as Record<string, unknown>) }),
  })
  return storedToAdminProperty(slug, stored as unknown as Record<string, unknown>)
}

export async function setPropertyHidden(c: EnvContext, slug: string, hidden: boolean): Promise<AdminProperty | null> {
  const existingDoc = await getPropertyDoc(c, slug)
  if (!existingDoc) return null
  const existing = fromFirestoreFields(existingDoc.fields)
  const stored = {
    ...existing,
    hidden,
    updatedAt: new Date().toISOString(),
  }
  await firestoreFetch(c, `/${COLLECTIONS.properties}/${encodeURIComponent(slug)}`, {
    method: 'PATCH',
    body: JSON.stringify({ fields: toFirestoreFields(stored) }),
  })
  return storedToAdminProperty(slug, stored)
}

export async function deleteProperty(c: EnvContext, slug: string): Promise<boolean> {
  const existingDoc = await getPropertyDoc(c, slug)
  if (!existingDoc) return false
  await firestoreFetch(c, `/${COLLECTIONS.properties}/${encodeURIComponent(slug)}`, { method: 'DELETE' })
  return true
}

export async function createAdminSessionRow(c: EnvContext, id: string, expiresAt: number): Promise<void> {
  const stored = {
    expiresAt: new Date(expiresAt).toISOString(),
    createdAt: new Date().toISOString(),
  }
  await firestoreFetch(c, `/${COLLECTIONS.sessions}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ fields: toFirestoreFields(stored) }),
  })
}

export async function adminSessionExists(c: EnvContext, id: string): Promise<boolean> {
  try {
    const doc = await firestoreFetch(c, `/${COLLECTIONS.sessions}/${encodeURIComponent(id)}`) as { fields?: Record<string, unknown> }
    const stored = fromFirestoreFields(doc.fields)
    const expiresAt = Date.parse(String(stored.expiresAt ?? ''))
    return Number.isFinite(expiresAt) && expiresAt > Date.now()
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Firebase 404')) return false
    throw error
  }
}


export async function deleteAdminSessionRow(c: EnvContext, id: string): Promise<void> {
  try {
    await firestoreFetch(c, `/${COLLECTIONS.sessions}/${encodeURIComponent(id)}`, { method: 'DELETE' })
  } catch (error) {
    if (!(error instanceof Error && error.message.startsWith('Firebase 404'))) throw error
  }
}

export async function deleteExpiredAdminSessions(c: EnvContext): Promise<void> {
  let res: { documents?: any[] } | undefined
  try {
    res = await firestoreFetch(c, `/${COLLECTIONS.sessions}?pageSize=300`) as { documents?: any[] }
  } catch {
    return
  }
  const docs = Array.isArray(res?.documents) ? res.documents : []
  const now = Date.now()
  for (const doc of docs) {
    const stored = fromFirestoreFields(doc.fields)
    const expiresAt = Date.parse(String(stored.expiresAt ?? ''))
    if (!Number.isFinite(expiresAt) || expiresAt <= now) {
      const id = docIdFromName(doc.name)
      try {
        await firestoreFetch(c, `/${COLLECTIONS.sessions}/${encodeURIComponent(id)}`, { method: 'DELETE' })
      } catch {
        // Ignore cleanup failures for individual expired sessions.
      }
    }
  }
}

export type AdminLoginLimit = {
  failed_count: number
  window_reset_at: string
}

export async function getAdminLoginLimit(c: EnvContext, ipHash: string): Promise<AdminLoginLimit | null> {
  try {
    const doc = await firestoreFetch(c, `/${COLLECTIONS.loginLimits}/${encodeURIComponent(ipHash)}`) as { fields?: Record<string, unknown> }
    const stored = fromFirestoreFields(doc.fields)
    return {
      failed_count: Number(stored.failed_count ?? 0),
      window_reset_at: String(stored.window_reset_at ?? ''),
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Firebase 404')) return null
    throw error
  }
}

export async function saveAdminLoginFailure(
  c: EnvContext,
  ipHash: string,
  failedCount: number,
  windowResetAt: number,
): Promise<void> {
  const stored = {
    ipHash,
    failed_count: failedCount,
    window_reset_at: new Date(windowResetAt).toISOString(),
    updated_at: new Date().toISOString(),
  }
  await firestoreFetch(c, `/${COLLECTIONS.loginLimits}/${encodeURIComponent(ipHash)}`, {
    method: 'PATCH',
    body: JSON.stringify({ fields: toFirestoreFields(stored) }),
  })
}

export async function clearAdminLoginFailures(c: EnvContext, ipHash: string): Promise<void> {
  try {
    await firestoreFetch(c, `/${COLLECTIONS.loginLimits}/${encodeURIComponent(ipHash)}`, { method: 'DELETE' })
  } catch (error) {
    if (!(error instanceof Error && error.message.startsWith('Firebase 404'))) throw error
  }
}

// Used by the one-time migration script to write a full property document.
export async function writeStoredProperty(c: EnvContext, slug: string, stored: Record<string, unknown>) {
  await firestoreFetch(c, `/${COLLECTIONS.properties}/${encodeURIComponent(slug)}`, {
    method: 'PATCH',
    body: JSON.stringify({ fields: toFirestoreFields(stored) }),
  })
}

