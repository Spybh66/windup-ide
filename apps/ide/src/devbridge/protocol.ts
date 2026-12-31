// The development bridge lets a tool on the developer's own machine (Claude Code, a script) drive this page:
// read and write project files, run commands, control the simulation and read NetworkTables. The page polls a
// server on 127.0.0.1 that scripts/dev-bridge.mjs runs. No browser or vscode imports, so Node tests can load it.

export interface BridgeRequest {
  id: string
  method: string
  params?: Record<string, unknown>
}

export type BridgeResponse = { id: string; ok: true; result: unknown } | { id: string; ok: false; error: string }

export interface BridgeTarget {
  port: number
  token: string
}

/**
 * Reads `?devBridge=<port>:<token>` from the page address. The bridge is off unless the address asks for it, and
 * it never runs with a lesson open: a learner's page must not be driven from outside.
 */
export function bridgeTarget(search: string): BridgeTarget | undefined {
  const query = new URLSearchParams(search)
  if (query.has('lesson')) return undefined
  const match = /^(\d{4,5}):([A-Za-z0-9]{16,64})$/.exec(query.get('devBridge') ?? '')
  if (!match) return undefined
  const port = Number(match[1])
  return port >= 1024 && port <= 65535 ? { port, token: match[2] } : undefined
}

/**
 * Whether a page at this host may be driven. Only a site on the developer's own computer: on a public site the
 * address alone would let any program listening on a visitor's computer read and change their project.
 */
export function bridgeHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]' || hostname.endsWith('.localhost')
}

export type BridgeHandlers = Record<string, (params: Record<string, unknown>) => unknown>

/** Runs one request. A failure becomes an error response, never an exception. */
export async function dispatch(handlers: BridgeHandlers, request: BridgeRequest): Promise<BridgeResponse> {
  const handler = Object.hasOwn(handlers, request.method) ? handlers[request.method] : undefined
  if (!handler) return { id: request.id, ok: false, error: `unknown method ${request.method}. Methods: ${Object.keys(handlers).sort().join(', ')}` }
  try {
    return { id: request.id, ok: true, result: (await handler(request.params ?? {})) ?? null }
  } catch (error) {
    return { id: request.id, ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}

/** A string parameter, or an error that names it. */
export function stringParam(params: Record<string, unknown>, name: string): string {
  const value = params[name]
  if (typeof value !== 'string' || value === '') throw new Error(`parameter ${name} must be a string`)
  return value
}
