// The development bridge: lets a tool on this computer (Claude Code, a script) drive a running copy of the IDE.
// The page polls this server, which listens on 127.0.0.1 only and wants a token on every request.
//
//   node scripts/dev-bridge.mjs serve [--port 5179]     start the server, print the address to open
//   node scripts/dev-bridge.mjs call <method> [json]     run one method in the page and print the result
//
// Methods: ping, fs.list, fs.read, fs.write, fs.delete, vscode.command, vscode.commands, console.tail, build, test, config.get, config.set,
// sim.start, sim.stop, sim.status, sim.snapshot, sim.send, nt.topics, nt.get, nt.set. See docs/operations/dev-bridge.md.
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const STATE = path.join(ROOT, '.cache', 'dev-bridge.json')
const POLL_MS = 25000
const CALL_MS = 120000

export function newToken() {
  return randomBytes(24).toString('hex')
}

/** The queue between callers and the page. `now` and timers are the caller's, so tests need no clock. */
export function createBridge({ pollMs = POLL_MS, callMs = CALL_MS } = {}) {
  let nextId = 1
  const queued = []
  const pending = new Map()
  let waitingPoll

  const flush = () => {
    if (!waitingPoll || queued.length === 0) return
    const { resolve, timer } = waitingPoll
    waitingPoll = undefined
    clearTimeout(timer)
    resolve(queued.splice(0))
  }

  return {
    /** Queues a method for the page. Resolves with the page's response. */
    call(method, params = {}) {
      const id = String(nextId++)
      return new Promise((resolve) => {
        const timer = setTimeout(() => {
          pending.delete(id)
          // A page that attaches later must not run a call its caller gave up on
          const at = queued.findIndex((request) => request.id === id)
          if (at !== -1) queued.splice(at, 1)
          resolve({ id, ok: false, error: 'no page answered. Open the IDE with the devBridge address that serve printed' })
        }, callMs)
        pending.set(id, { resolve, timer })
        queued.push({ id, method, params })
        flush()
      })
    },
    /** The page asks for work. Resolves with the queued requests, or an empty list after pollMs. */
    poll(now = false) {
      if (waitingPoll) {
        clearTimeout(waitingPoll.timer)
        waitingPoll.resolve([])
      }
      if (queued.length || now) return Promise.resolve(queued.splice(0))
      return new Promise((resolve) => {
        const timer = setTimeout(() => {
          waitingPoll = undefined
          resolve([])
        }, pollMs)
        waitingPoll = { resolve, timer }
      })
    },
    /** The page reports the result of a request. Returns false for a request nobody waits for. */
    result(response) {
      const entry = pending.get(response?.id)
      if (!entry) return false
      pending.delete(response.id)
      clearTimeout(entry.timer)
      entry.resolve(response)
      return true
    }
  }
}

const readBody = (request) =>
  new Promise((resolve, reject) => {
    let text = ''
    request.on('data', (chunk) => {
      text += chunk
      if (text.length > 32 * 1024 * 1024) reject(new Error('body too large'))
    })
    request.on('end', () => {
      try {
        resolve(text ? JSON.parse(text) : {})
      } catch (error) {
        reject(error)
      }
    })
    request.on('error', reject)
  })

/** The HTTP handler. Every route but the CORS preflight wants the token. */
export function createHandler(bridge, token) {
  return async (request, response) => {
    // The page is served from another origin (the dev server or the deployed site). The token is the gate.
    response.setHeader('access-control-allow-origin', request.headers.origin ?? '*')
    response.setHeader('access-control-allow-headers', 'content-type, x-dev-bridge-token')
    response.setHeader('access-control-allow-private-network', 'true')
    response.setHeader('vary', 'origin')
    const send = (status, body) => {
      response.writeHead(status, { 'content-type': 'application/json' })
      response.end(JSON.stringify(body))
    }
    if (request.method === 'OPTIONS') return void response.writeHead(204).end()
    if (request.headers['x-dev-bridge-token'] !== token) return send(403, { error: 'wrong token' })
    if (request.method !== 'POST') return send(405, { error: 'POST only' })
    try {
      const body = await readBody(request)
      if (request.url === '/poll' || request.url === '/poll?now') return send(200, await bridge.poll(request.url.endsWith('?now')))
      if (request.url === '/result') return send(200, { accepted: bridge.result(body) })
      if (request.url === '/call') {
        if (typeof body.method !== 'string') return send(400, { error: 'method must be a string' })
        return send(200, await bridge.call(body.method, body.params ?? {}))
      }
      send(404, { error: 'unknown route' })
    } catch (error) {
      send(400, { error: String(error.message ?? error) })
    }
  }
}

function serve(port) {
  const token = newToken()
  const server = http.createServer(createHandler(createBridge(), token))
  server.listen(port, '127.0.0.1', () => {
    fs.mkdirSync(path.dirname(STATE), { recursive: true })
    fs.writeFileSync(STATE, JSON.stringify({ port, token }))
    console.log(`dev bridge on 127.0.0.1:${port}`)
    console.log(`open the IDE with this added to its address:  ?devBridge=${port}:${token}`)
    console.log('then: node scripts/dev-bridge.mjs call ping')
  })
  const stop = () => {
    fs.rmSync(STATE, { force: true })
    process.exit(0)
  }
  process.on('SIGINT', stop)
  process.on('SIGTERM', stop)
}

async function call(method, json) {
  if (!fs.existsSync(STATE)) throw new Error('the dev bridge is not running. Start it with: node scripts/dev-bridge.mjs serve')
  const { port, token } = JSON.parse(fs.readFileSync(STATE, 'utf8'))
  const response = await fetch(`http://127.0.0.1:${port}/call`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-dev-bridge-token': token },
    body: JSON.stringify({ method, params: json ? JSON.parse(json) : {} })
  })
  const result = await response.json()
  console.log(typeof result.result === 'string' ? result.result : JSON.stringify(result.ok ? result.result : result, null, 2))
  if (!result.ok) process.exitCode = 1
}

if (import.meta.filename === path.resolve(process.argv[1] ?? '')) {
  const [command, ...rest] = process.argv.slice(2)
  try {
    if (command === 'serve') serve(rest[0] === '--port' ? Number(rest[1]) : 5179)
    else if (command === 'call' && rest[0]) await call(rest[0], rest[1])
    else throw new Error('usage: dev-bridge.mjs serve [--port n] | call <method> [json params]')
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }
}
