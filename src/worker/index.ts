import { Hono } from 'hono'

import { api } from '../../api/_app'

// The Cloudflare Worker in front of the static site: serves the shared /api
// routes and falls through to the built assets (SPA mode). The same API runs
// as a Vercel serverless function from api/[[...route]].ts.
type Env = {
  ASSETS: Fetcher
}

const app = new Hono<{ Bindings: Env }>()

app.route('/', api)
app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
