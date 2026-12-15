import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// On Vercel (VERCEL=1) Vite builds only the static client into dist/ and the
// serverless function in api/ serves /api. Locally and on Cloudflare, the
// Cloudflare plugin also builds the Worker into dist/emerald_acres.
const isVercel = Boolean((globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.VERCEL)

export default defineConfig({
  plugins: [react(), tailwindcss(), ...(isVercel ? [] : [cloudflare()])],
  server: { port: 5307, strictPort: true },
})
