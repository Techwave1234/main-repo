import { readEnv } from '../api/env.js'
import { storageConfigured, writeStoredProperty } from '../api/store.js'

const proc = (globalThis as any).process as { env: Record<string, string | undefined>; argv: string[]; exit: (code?: number) => void }
const c = { env: proc.env }
const force = proc.argv.includes('--force')

if (!storageConfigured(c)) {
  console.error('Firebase is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY.')
  proc.exit(1)
}

const supabaseUrl = readEnv(c, 'SUPABASE_URL')?.replace(/\/$/, '')
const supabaseKey = readEnv(c, 'SUPABASE_SERVICE_ROLE_KEY')
if (!supabaseUrl || !supabaseKey) {
  console.error('Supabase is not configured. Keep SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY until migration is done.')
  proc.exit(1)
}


const res = await fetch(`${supabaseUrl}/rest/v1/emerald_acres_properties?select=*&order=sort_order.asc`, {
  headers: {
    apikey: supabaseKey as string,
    Authorization: `Bearer ${supabaseKey}`,
  },
  cache: 'no-store',
})
if (!res.ok) {
  console.error(`Could not read Supabase: ${res.status} ${await res.text()}`)
  proc.exit(1)
}
const rows = (await res.json()) as any[]

let imported = 0
for (const row of rows) {
  const stored = {
    title: row.title,
    purpose: row.purpose,
    type: row.type,
    state: row.state,
    city: row.city,
    neighborhood: row.neighborhood,
    price: Number(row.price),
    beds: row.beds,
    baths: row.baths,
    sqm: row.sqm,
    titleType: row.title_type,
    verified: Boolean(row.verified),
    featured: Boolean(row.featured),
    hidden: Boolean(row.hidden),
    images: Array.isArray(row.images) ? row.images : [],
    summary: row.summary,
    description: Array.isArray(row.description) ? row.description : [],
    features: Array.isArray(row.features) ? row.features : [],
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    map: row.map ?? { lat: 9.0765, lng: 7.4898 },
    agent: row.agent,
    listed: row.listed,
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
  }
  await writeStoredProperty(c, row.slug, stored)
  imported += 1
  console.log(`Imported ${row.slug}`)
}

console.log(`Imported ${imported} of ${rows.length} listings.`)
if (!force) console.log('Run again with --force only if you want to overwrite existing documents.')