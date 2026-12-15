import { handle } from 'hono/vercel'

import { api } from './app.js'

// Vercel serverless function. Every /api/* request lands here and is handled
// by the same Hono app that runs in the Cloudflare Worker.
export const config = { runtime: 'nodejs' }

export default handle(api)
