export type EnvContext = { env: unknown }

/** Read an env var from Cloudflare bindings or from Vercel's process.env. */
export function readEnv(c: EnvContext, key: string): string | undefined {
  const bindings = c.env as Record<string, unknown> | undefined
  const fromBindings = bindings?.[key]
  if (typeof fromBindings === 'string' && fromBindings.length > 0) return fromBindings

  // Vercel Edge exposes environment variables on process.env and does not pass
  // them as Hono bindings. Cloudflare Workers use c.env instead.
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
  const fromProcess = proc?.env?.[key]
  if (typeof fromProcess === 'string' && fromProcess.length > 0) return fromProcess
  return undefined
}
