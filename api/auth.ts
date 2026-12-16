import type { Context } from 'hono'
import { deleteCookie, getSignedCookie, setSignedCookie } from 'hono/cookie'

import { readEnv } from './env.js'
import {
  adminSessionExists,
  createAdminSessionRow,
  deleteAdminSessionRow,
  deleteExpiredAdminSessions,
} from './store.js'

export type AdminBindings = {
  ADMIN_PASSWORD?: string
  ADMIN_SESSION_SECRET?: string
  ALLOW_DEFAULT_ADMIN_PASSWORD?: string
}

export type AdminContext = Context<{ Bindings: AdminBindings }>

export const ADMIN_COOKIE = 'ea_admin_session'

const COOKIE_PATH = '/api/admin'
const SESSION_TTL_SECONDS = 60 * 60 * 12 // 12 hours
const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000

/** Local development password. Production must set a private ADMIN_PASSWORD. */
export const DEFAULT_ADMIN_PASSWORD = 'emarald acres'

export function adminConfig(c: AdminContext) {
  const configured = readEnv(c, 'ADMIN_PASSWORD')?.trim()
  const allowDefault = readEnv(c, 'ALLOW_DEFAULT_ADMIN_PASSWORD')?.trim().toLowerCase() === 'true'
  const usesDefault = !configured || configured.toLowerCase() === DEFAULT_ADMIN_PASSWORD
  // The default password is allowed only when local development turns it on.
  if (usesDefault && !allowDefault) return null
  const password = configured || DEFAULT_ADMIN_PASSWORD
  const secret = readEnv(c, 'ADMIN_SESSION_SECRET') || `ea-admin-session::${password}`
  return { password, secret }
}

async function sha256(value: string) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))
}

/** Compare two passwords without leaking length or content through timing. */
export async function passwordMatches(candidate: string, expected: string) {
  const [a, b] = await Promise.all([sha256(candidate), sha256(expected)])
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]
  return diff === 0
}

function cookieOptions(c: AdminContext) {
  return {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === 'https:',
    sameSite: 'Strict' as const,
    path: COOKIE_PATH,
  }
}

function randomId() {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

async function readAdminSession(c: AdminContext, secret: string) {
  const raw = await getSignedCookie(c, secret, ADMIN_COOKIE)
  if (typeof raw !== 'string') return null
  const dot = raw.indexOf('.')
  if (dot <= 0) return null
  const expiresAt = Number(raw.slice(0, dot))
  const id = raw.slice(dot + 1)
  if (!Number.isFinite(expiresAt) || !id) return null
  return { id, expiresAt }
}

export async function issueAdminSession(c: AdminContext, secret: string) {
  const expiresAt = Date.now() + SESSION_TTL_MS
  const id = randomId()
  try {
    await deleteExpiredAdminSessions(c)
  } catch (error) {
    console.error('deleteExpiredAdminSessions failed', error)
  }
  await createAdminSessionRow(c, id, expiresAt)
  await setSignedCookie(c, ADMIN_COOKIE, `${expiresAt}.${id}`, secret, {
    ...cookieOptions(c),
    maxAge: SESSION_TTL_SECONDS,
  })
  return expiresAt
}

export async function hasAdminSession(c: AdminContext, secret: string) {
  const session = await readAdminSession(c, secret)
  if (!session || session.expiresAt <= Date.now()) return false
  try {
    return await adminSessionExists(c, session.id)
  } catch (error) {
    console.error('adminSessionExists failed', error)
    return false
  }
}

/** Delete this session from the server so an old copied cookie stops working. */
export async function revokeAdminSession(c: AdminContext, secret: string) {
  const session = await readAdminSession(c, secret)
  if (!session) return
  await deleteAdminSessionRow(c, session.id)
}

export function clearAdminSession(c: AdminContext) {
  deleteCookie(c, ADMIN_COOKIE, cookieOptions(c))
}
