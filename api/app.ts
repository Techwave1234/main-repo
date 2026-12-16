import { Hono } from 'hono'

import {
  adminConfig,
  clearAdminSession,
  hasAdminSession,
  issueAdminSession,
  passwordMatches,
  revokeAdminSession,
  type AdminBindings,
  type AdminContext,
} from './auth.js'
import { PROPERTIES } from './data.js'
import { validatePropertyFields } from './propertyInput.js'
import {
  clearAdminLoginFailures,
  createProperty,
  deleteProperty,
  getAdminLoginLimit,
  listAdminProperties,
  listProperties,
  saveAdminLoginFailure,
  setPropertyHidden,
  storageConfigured,
  updateProperty,
} from './store.js'
import { validateContact, validateInspection, validateListing, type FieldErrors } from './validation.js'

// The API routes shared by the Cloudflare Worker (src/worker/index.ts) and the
// Vercel serverless function (api/[[...route]].ts). Public pages read listings
// from Supabase; admin routes change them after the session cookie is checked.
const app = new Hono<{ Bindings: AdminBindings }>()

const reference = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`

async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json()
    return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null
  } catch {
    return null
  }
}

const invalid = (fieldErrors: FieldErrors) => Response.json({ error: 'Please check the highlighted fields.', fieldErrors }, { status: 422 })
const badJson = () => Response.json({ error: 'Send a JSON object.' }, { status: 400 })

// Limit password guessing: 10 wrong passwords per IP in 15 minutes.
// Limits live in Supabase so they survive server restarts.
const MAX_LOGIN_ATTEMPTS = 10
const LOGIN_WINDOW_MS = 15 * 60 * 1000

function clientIp(c: AdminContext) {
  return (
    c.req.header('cf-connecting-ip') ||
    c.req.header('x-real-ip') ||
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
    'local'
  )
}

function retryText(ms: number) {
  const minutes = Math.max(1, Math.ceil(ms / 60000))
  return `Too many wrong passwords. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`
}

async function hashIp(ip: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip)))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

async function adminDenied(c: AdminContext) {
  const config = adminConfig(c)
  if (!config) return c.json({ error: 'Admin login is not set up on the server.' }, 503)
  if (!(await hasAdminSession(c, config.secret))) return c.json({ error: 'Please sign in again.' }, 401)
  return null
}

app.get('/api/health', (c) => c.json({ ok: true }))

app.get('/api/properties', async (c) => {
  c.header('Cache-Control', 'no-store')
  if (!storageConfigured(c)) return c.json({ properties: PROPERTIES })
  try {
    return c.json({ properties: await listProperties(c) })
  } catch (error) {
    console.error('listProperties failed', error)
    return c.json({ properties: PROPERTIES })
  }
})

app.get('/api/admin/session', async (c) => {
  c.header('Cache-Control', 'no-store')
  const config = adminConfig(c)
  if (!config) return c.json({ authenticated: false, configured: false, storage: storageConfigured(c) })
  return c.json({
    authenticated: await hasAdminSession(c, config.secret),
    configured: true,
    storage: storageConfigured(c),
  })
})

app.post('/api/admin/login', async (c) => {
  c.header('Cache-Control', 'no-store')
  const config = adminConfig(c)
  if (!config) return c.json({ error: 'Admin login is not set up on the server.' }, 503)

  const body = await readBody(c.req.raw)
  if (!body) return badJson()
  const password = typeof body.password === 'string' ? body.password : ''
  if (!password) return c.json({ error: 'Enter your admin password.' }, 422)

  const ipHash = await hashIp(clientIp(c))
  const now = Date.now()
  let active: { count: number; resetAt: number } | undefined
  try {
    const current = await getAdminLoginLimit(c, ipHash)
    const resetAt = current ? Date.parse(current.window_reset_at) : 0
    if (current && resetAt > now) active = { count: Number(current.failed_count) || 0, resetAt }
  } catch (error) {
    console.error('getAdminLoginLimit failed', error)
    return c.json({ error: 'Could not check the login limit. Try again.' }, 503)
  }
  if (active && active.count >= MAX_LOGIN_ATTEMPTS) {
    const wait = active.resetAt - now
    c.header('Retry-After', String(Math.ceil(wait / 1000)))
    return c.json({ error: retryText(wait) }, 429)
  }

  if (!(await passwordMatches(password, config.password))) {
    const nextCount = active ? active.count + 1 : 1
    const nextResetAt = active ? active.resetAt : now + LOGIN_WINDOW_MS
    try {
      await saveAdminLoginFailure(c, ipHash, nextCount, nextResetAt)
    } catch (error) {
      console.error('saveAdminLoginFailure failed', error)
      return c.json({ error: 'Could not check the login limit. Try again.' }, 503)
    }
    return c.json({ error: 'Incorrect password.' }, 401)
  }

  try {
    await clearAdminLoginFailures(c, ipHash)
  } catch (error) {
    console.error('clearAdminLoginFailures failed', error)
  }
  try {
    const expiresAt = await issueAdminSession(c, config.secret)
    return c.json({ ok: true, expiresAt })
  } catch (error) {
    console.error('issueAdminSession failed', error)
    return c.json({ error: 'Could not start admin session. Try again.' }, 503)
  }
})

app.post('/api/admin/logout', async (c) => {
  c.header('Cache-Control', 'no-store')
  const body = await readBody(c.req.raw)
  if (!body) return badJson()
  const config = adminConfig(c)
  if (config) {
    try {
      await revokeAdminSession(c, config.secret)
    } catch (error) {
      console.error('revokeAdminSession failed', error)
      return c.json({ error: 'Could not sign out on the server. Try again.' }, 503)
    }
  }
  clearAdminSession(c)
  return c.json({ ok: true })
})

// ---------------------------------------------------------------------------
// Admin listing management

app.get('/api/admin/properties', async (c) => {
  c.header('Cache-Control', 'no-store')
  const denied = await adminDenied(c)
  if (denied) return denied
  if (!storageConfigured(c)) return c.json({ error: 'Listing storage is not set up on the server.' }, 503)
  try {
    return c.json({ properties: await listAdminProperties(c) })
  } catch (error) {
    console.error('listAdminProperties failed', error)
    return c.json({ error: 'Could not load listings from storage.' }, 500)
  }
})

app.post('/api/admin/properties', async (c) => {
  c.header('Cache-Control', 'no-store')
  const denied = await adminDenied(c)
  if (denied) return denied
  if (!storageConfigured(c)) return c.json({ error: 'Listing storage is not set up on the server.' }, 503)
  const body = await readBody(c.req.raw)
  if (!body) return badJson()
  const { errors, fields } = validatePropertyFields(body)
  if (!fields) return c.json({ error: 'Please check the highlighted fields.', fieldErrors: errors }, 422)
  try {
    return c.json({ ok: true, property: await createProperty(c, fields) }, 201)
  } catch (error) {
    console.error('createProperty failed', error)
    return c.json({ error: 'Could not save the listing.' }, 500)
  }
})

app.put('/api/admin/properties/:slug', async (c) => {
  c.header('Cache-Control', 'no-store')
  const denied = await adminDenied(c)
  if (denied) return denied
  if (!storageConfigured(c)) return c.json({ error: 'Listing storage is not set up on the server.' }, 503)
  const body = await readBody(c.req.raw)
  if (!body) return badJson()
  const { errors, fields } = validatePropertyFields(body)
  if (!fields) return c.json({ error: 'Please check the highlighted fields.', fieldErrors: errors }, 422)
  try {
    const property = await updateProperty(c, c.req.param('slug'), fields)
    if (!property) return c.json({ error: 'Listing not found.' }, 404)
    return c.json({ ok: true, property })
  } catch (error) {
    console.error('updateProperty failed', error)
    return c.json({ error: 'Could not save the listing.' }, 500)
  }
})

app.patch('/api/admin/properties/:slug/visibility', async (c) => {
  c.header('Cache-Control', 'no-store')
  const denied = await adminDenied(c)
  if (denied) return denied
  if (!storageConfigured(c)) return c.json({ error: 'Listing storage is not set up on the server.' }, 503)
  const body = await readBody(c.req.raw)
  if (!body || typeof body.hidden !== 'boolean') return c.json({ error: 'Send hidden as true or false.' }, 400)
  try {
    const property = await setPropertyHidden(c, c.req.param('slug'), body.hidden)
    if (!property) return c.json({ error: 'Listing not found.' }, 404)
    return c.json({ ok: true, property })
  } catch (error) {
    console.error('setPropertyHidden failed', error)
    return c.json({ error: 'Could not update the listing.' }, 500)
  }
})

app.delete('/api/admin/properties/:slug', async (c) => {
  c.header('Cache-Control', 'no-store')
  const denied = await adminDenied(c)
  if (denied) return denied
  if (!storageConfigured(c)) return c.json({ error: 'Listing storage is not set up on the server.' }, 503)
  try {
    const removed = await deleteProperty(c, c.req.param('slug'))
    if (!removed) return c.json({ error: 'Listing not found.' }, 404)
    return c.json({ ok: true })
  } catch (error) {
    console.error('deleteProperty failed', error)
    return c.json({ error: 'Could not delete the listing.' }, 500)
  }
})

// ---------------------------------------------------------------------------
// Public forms

app.post('/api/inspections', async (c) => {
  const body = await readBody(c.req.raw)
  if (!body) return badJson()
  const errors = validateInspection(body)
  if (Object.keys(errors).length) return invalid(errors)
  return c.json({ ok: true, reference: reference('IN') }, 201)
})

app.post('/api/listings', async (c) => {
  const body = await readBody(c.req.raw)
  if (!body) return badJson()
  const errors = validateListing(body)
  if (Object.keys(errors).length) return invalid(errors)
  return c.json({ ok: true, reference: reference('LP') }, 201)
})

app.post('/api/contact', async (c) => {
  const body = await readBody(c.req.raw)
  if (!body) return badJson()
  const errors = validateContact(body)
  if (Object.keys(errors).length) return invalid(errors)
  return c.json({ ok: true, reference: reference('CT') }, 201)
})

app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))

export { app as api }
