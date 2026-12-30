// The proxy a build uses when the user sets none. FRC_PROXY_URL at build time picks it.
// It has no Node imports, so the browser test scenarios can load it too.

export const UPSTREAM_PROXY = 'https://frc-proxy.project516.dev'

/** The address in FRC_PROXY_URL without a trailing slash, or upstream's proxy when it is unset or empty. */
export function defaultProxy(env: Record<string, string | undefined>): string {
  const value = env.FRC_PROXY_URL?.trim().replace(/\/+$/, '')
  if (!value) return UPSTREAM_PROXY
  // A page served over https can reach no other address, and a path would break the proxy's routes
  if (!/^https:\/\/[\w.-]+(:\d+)?$/.test(value)) throw new Error(`FRC_PROXY_URL must look like https://proxy.example.com, not ${value}`)
  return value
}
