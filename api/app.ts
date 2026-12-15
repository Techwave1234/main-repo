import { Hono } from 'hono'

import { validateContact, validateInspection, validateListing, type FieldErrors } from '../src/shared/validation'

// The API routes shared by the Cloudflare Worker (src/worker/index.ts) and the
// Vercel serverless function (api/[[...route]].ts). Form routes validate input
// with the same rules the pages use and return a reference. Connect the
// handlers to email, a CRM or a database to keep bookings and submissions.
const app = new Hono()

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

app.get('/api/health', (c) => c.json({ ok: true }))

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
